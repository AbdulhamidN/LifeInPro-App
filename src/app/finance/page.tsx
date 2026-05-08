"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PlusCircle, Wallet, ArrowDownCircle, ArrowUpCircle } from "lucide-react"

const initialTransactions = [
  { id: 1, date: "2024-03-20", reason: "Grocery Store", amount: -85.50, type: "Withdrawal" },
  { id: 2, date: "2024-03-18", reason: "Salary Deposit", amount: 2500.00, type: "Deposit" },
  { id: 3, date: "2024-03-15", reason: "Netflix Subscription", amount: -15.99, type: "Withdrawal" },
  { id: 4, date: "2024-03-10", reason: "Rent", amount: -1200.00, type: "Withdrawal" },
]

export default function Finance() {
  const [transactions, setTransactions] = useState(initialTransactions)
  const totalBalance = transactions.reduce((acc, curr) => acc + curr.amount, 0)

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Finance & Budget</h1>
          <p className="text-muted-foreground">Track your spending and manage your wealth.</p>
        </div>
        <Button className="gap-2">
          <PlusCircle className="h-4 w-4" /> Add Transaction
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-primary text-primary-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium opacity-80">Total Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${totalBalance.toLocaleString()}</div>
            <p className="text-xs opacity-70 mt-1">Updated just now</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Monthly Withdrawals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">-$1,301.49</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
              <ArrowDownCircle className="h-3 w-3" /> 52% of monthly budget used
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Monthly Deposits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600">+$2,500.00</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
              <ArrowUpCircle className="h-3 w-3" /> Primary income source active
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>A detailed list of your recent financial activity.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.date}</TableCell>
                  <TableCell>{t.reason}</TableCell>
                  <TableCell>{t.type}</TableCell>
                  <TableCell className={`text-right ${t.amount < 0 ? 'text-destructive' : 'text-emerald-600'}`}>
                    {t.amount < 0 ? '-' : '+'}${Math.abs(t.amount).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}