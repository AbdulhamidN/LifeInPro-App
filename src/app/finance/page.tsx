"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { PlusCircle, Wallet, ArrowDownCircle, ArrowUpCircle, TrendingDown, Target, Save } from "lucide-react"
import { useFirestore, useUser, useDoc, useCollection } from "@/firebase"
import { doc, setDoc, collection, addDoc, serverTimestamp, query, where } from "firebase/firestore"
import { format, startOfMonth } from "date-fns"

export default function Finance() {
  const { user } = useUser()
  const db = useFirestore()
  const currentMonthId = format(new Date(), "yyyy-MM")
  
  const budgetPath = user ? `users/${user.uid}/budgets/${currentMonthId}` : null
  const { data: budget } = useDoc(budgetPath)
  
  const expensesQuery = useMemo(() => {
    if (!db || !user) return null
    return query(
      collection(db, `users/${user.uid}/expenses`),
      where("monthId", "==", currentMonthId)
    )
  }, [db, user, currentMonthId])
  
  const { data: expenses = [] } = useCollection(expensesQuery)

  const [isPlanning, setIsPlanning] = useState(false)
  const [isAddingExpense, setIsAddingExpense] = useState(false)
  
  // Local state for planning
  const [totalLimit, setTotalLimit] = useState(0)
  const [plannedCategories, setPlannedCategories] = useState<{name: string, allocated: number}[]>([])
  
  // Local state for new expense
  const [newExpenseAmount, setNewExpenseAmount] = useState("")
  const [newExpenseCategory, setNewExpenseCategory] = useState("")

  const totalSpent = useMemo(() => expenses.reduce((acc, curr: any) => acc + curr.amount, 0), [expenses])
  const remaining = (budget?.totalLimit || 0) - totalSpent

  const handleSaveBudget = () => {
    if (!user || !db) return
    setDoc(doc(db, `users/${user.uid}/budgets/${currentMonthId}`), {
      monthId: currentMonthId,
      totalLimit,
      plannedCategories
    }, { merge: true })
    setIsPlanning(false)
  }

  const handleAddExpense = () => {
    if (!user || !db || !newExpenseAmount || !newExpenseCategory) return
    addDoc(collection(db, `users/${user.uid}/expenses`), {
      amount: parseFloat(newExpenseAmount),
      category: newExpenseCategory,
      date: new Date().toISOString(),
      monthId: currentMonthId
    })
    setNewExpenseAmount("")
    setNewExpenseCategory("")
    setIsAddingExpense(false)
  }

  const handleAddCategoryRow = () => {
    setPlannedCategories([...plannedCategories, { name: "", allocated: 0 }])
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Finance</h1>
          <p className="text-muted-foreground">Plan your month. Track every cent.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => {
            if (budget) {
              setTotalLimit(budget.totalLimit)
              setPlannedCategories(budget.plannedCategories || [])
            }
            setIsPlanning(true)
          }}>
            <Target className="h-4 w-4 mr-2" /> Plan {currentMonthId}
          </Button>
          <Button onClick={() => setIsAddingExpense(true)}>
            <PlusCircle className="h-4 w-4 mr-2" /> Log Expense
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-primary text-primary-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium opacity-80">Budget Remaining</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">ETB {remaining.toLocaleString()}</div>
            <p className="text-xs opacity-70 mt-1">From total: ETB {budget?.totalLimit || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">-ETB {totalSpent.toLocaleString()}</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
              <TrendingDown className="h-3 w-3" /> {Math.round((totalSpent / (budget?.totalLimit || 1)) * 100)}% of limit
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{format(new Date(), "MMMM")}</div>
            <p className="text-xs text-muted-foreground mt-1">Cycle ends in {30 - new Date().getDate()} days</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Budget Categories</CardTitle>
            <CardDescription>Target vs. Actual spending per category</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Planned</TableHead>
                  <TableHead>Spent</TableHead>
                  <TableHead className="text-right">Left</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {budget?.plannedCategories?.map((cat: any, i: number) => {
                  const spentInCat = expenses.filter((e: any) => e.category === cat.name).reduce((acc, curr: any) => acc + curr.amount, 0)
                  return (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{cat.name}</TableCell>
                      <TableCell>ETB {cat.allocated}</TableCell>
                      <TableCell>ETB {spentInCat}</TableCell>
                      <TableCell className={`text-right ${cat.allocated - spentInCat < 0 ? 'text-destructive' : 'text-emerald-600'}`}>
                        ETB {(cat.allocated - spentInCat).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest transactions for this period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {expenses.slice(0, 5).map((exp: any, i: number) => (
                <div key={i} className="flex items-center justify-between border-b pb-2">
                  <div>
                    <p className="text-sm font-bold">{exp.category}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(exp.date), "MMM dd")}</p>
                  </div>
                  <div className="text-destructive font-mono">-ETB {exp.amount.toFixed(2)}</div>
                </div>
              ))}
              {expenses.length === 0 && <p className="text-center text-muted-foreground py-8">No expenses logged yet.</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Planning Dialog */}
      <Dialog open={isPlanning} onOpenChange={setIsPlanning}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Monthly Budget Planner - {currentMonthId}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label>Total Monthly Limit (ETB)</Label>
              <Input 
                type="number" 
                value={totalLimit} 
                onChange={e => setTotalLimit(parseFloat(e.target.value))}
                placeholder="e.g. 5000"
              />
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label>Categories</Label>
                <Button variant="outline" size="sm" onClick={handleAddCategoryRow}>Add Category</Button>
              </div>
              {plannedCategories.map((cat, i) => (
                <div key={i} className="flex gap-2">
                  <Input 
                    placeholder="Category Name" 
                    value={cat.name}
                    onChange={e => {
                      const newCats = [...plannedCategories]
                      newCats[i].name = e.target.value
                      setPlannedCategories(newCats)
                    }}
                  />
                  <Input 
                    type="number" 
                    placeholder="Allocated" 
                    value={cat.allocated}
                    onChange={e => {
                      const newCats = [...plannedCategories]
                      newCats[i].allocated = parseFloat(e.target.value)
                      setPlannedCategories(newCats)
                    }}
                    className="w-32"
                  />
                  <Button variant="ghost" size="icon" onClick={() => setPlannedCategories(plannedCategories.filter((_, idx) => idx !== i))}>×</Button>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSaveBudget} className="w-full"><Save className="h-4 w-4 mr-2" />Save Monthly Plan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Expense Dialog */}
      <Dialog open={isAddingExpense} onOpenChange={setIsAddingExpense}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log New Expense</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Amount (ETB)</Label>
              <Input 
                type="number" 
                value={newExpenseAmount}
                onChange={e => setNewExpenseAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select onValueChange={setNewExpenseCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {budget?.plannedCategories?.map((cat: any) => (
                    <SelectItem key={cat.name} value={cat.name}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground mt-1">Only planned categories are available for selection.</p>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleAddExpense} className="w-full">Confirm Transaction</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
