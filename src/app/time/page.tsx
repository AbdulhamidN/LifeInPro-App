
"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Clock, Plus, AlertTriangle, CheckCircle2, Save, Trash2, Calendar as CalendarIcon } from "lucide-react"
import { useFirestore, useUser, useDoc } from "@/firebase"
import { doc, setDoc } from "firebase/firestore"
import { format, parse, differenceInMinutes, startOfDay, addMinutes } from "date-fns"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie } from "recharts"

type TimeBlock = {
  id: string
  startTime: string // HH:mm
  endTime: string // HH:mm
  activity: string
  category: string
  isCompleted: boolean
}

export default function TimeTracking() {
  const { user } = useUser()
  const db = useFirestore()
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"))
  const [isAddingBlock, setIsAddingBlock] = useState(false)
  const [editingBlock, setEditingBlock] = useState<Partial<TimeBlock> | null>(null)

  const schedulePath = user ? `users/${user.uid}/schedules/${selectedDate}` : null
  const { data: schedule } = useDoc(schedulePath)

  const blocks: TimeBlock[] = useMemo(() => {
    return (schedule?.blocks || []).sort((a: TimeBlock, b: TimeBlock) => a.startTime.localeCompare(b.startTime))
  }, [schedule])

  const gaps = useMemo(() => {
    const foundGaps: { start: string; end: string }[] = []
    let currentTime = "00:00"

    blocks.forEach(block => {
      if (block.startTime > currentTime) {
        foundGaps.push({ start: currentTime, end: block.startTime })
      }
      currentTime = block.endTime > currentTime ? block.endTime : currentTime
    })

    if (currentTime < "23:59") {
      foundGaps.push({ start: currentTime, end: "23:59" })
    }

    return foundGaps
  }, [blocks])

  const stats = useMemo(() => {
    const categoryTotals: Record<string, number> = {}
    blocks.forEach(block => {
      const start = parse(block.startTime, "HH:mm", new Date())
      const end = parse(block.endTime, "HH:mm", new Date())
      const duration = differenceInMinutes(end, start) / 60
      categoryTotals[block.category] = (categoryTotals[block.category] || 0) + duration
    })
    return Object.entries(categoryTotals).map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))
  }, [blocks])

  const handleSaveBlock = () => {
    if (!editingBlock?.startTime || !editingBlock?.endTime || !editingBlock?.activity || !user || !db) return

    const newBlock = {
      id: editingBlock.id || Math.random().toString(36).substr(2, 9),
      startTime: editingBlock.startTime,
      endTime: editingBlock.endTime,
      activity: editingBlock.activity,
      category: editingBlock.category || "Work",
      isCompleted: editingBlock.isCompleted || false
    }

    let updatedBlocks: TimeBlock[]
    if (editingBlock.id) {
      updatedBlocks = blocks.map(b => b.id === editingBlock.id ? newBlock : b)
    } else {
      updatedBlocks = [...blocks, newBlock]
    }

    setDoc(doc(db, `users/${user.uid}/schedules/${selectedDate}`), {
      date: selectedDate,
      blocks: updatedBlocks
    }, { merge: true })

    setEditingBlock(null)
    setIsAddingBlock(false)
  }

  const handleDeleteBlock = (id: string) => {
    if (!user || !db) return
    const updatedBlocks = blocks.filter(b => b.id !== id)
    setDoc(doc(db, `users/${user.uid}/schedules/${selectedDate}`), {
      date: selectedDate,
      blocks: updatedBlocks
    }, { merge: true })
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#8b5cf6']

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Time OS</h1>
          <p className="text-muted-foreground">Define your own intervals. Master your day.</p>
        </div>
        <div className="flex items-center gap-4">
          <Input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-40"
          />
          <Button onClick={() => { setEditingBlock({}); setIsAddingBlock(true); }}>
            <Plus className="h-4 w-4 mr-2" /> Add Interval
          </Button>
        </div>
      </div>

      {gaps.length > 0 && (
        <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Gaps Detected</AlertTitle>
          <AlertDescription>
            You have {gaps.length} unscheduled intervals today: {gaps.map(g => `${g.start}-${g.end}`).join(", ")}. Fill them now!
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="schedule" className="space-y-4">
        <TabsList>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="stats">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {blocks.map((block) => (
            <Card key={block.id} className="relative overflow-hidden group hover:shadow-lg transition-all border-primary/20">
              <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-center">
                  <Badge variant="outline" className="font-mono">
                    {block.startTime} - {block.endTime}
                  </Badge>
                  <Badge className={block.isCompleted ? "bg-emerald-500" : "bg-primary"}>
                    {block.category}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-2">
                <h3 className="font-bold text-lg">{block.activity}</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Duration: {differenceInMinutes(parse(block.endTime, "HH:mm", new Date()), parse(block.startTime, "HH:mm", new Date()))} mins
                </p>
              </CardContent>
              <CardFooter className="p-4 pt-0 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="sm" onClick={() => { setEditingBlock(block); setIsAddingBlock(true); }}>
                  Edit
                </Button>
                <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDeleteBlock(block.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
          {blocks.length === 0 && (
            <div className="col-span-full py-20 text-center border-2 border-dashed rounded-xl border-muted">
              <Clock className="h-12 w-12 mx-auto text-muted mb-4 opacity-20" />
              <p className="text-muted-foreground font-medium">No intervals scheduled yet.</p>
              <Button variant="link" onClick={() => { setEditingBlock({}); setIsAddingBlock(true); }}>Click here to start</Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="stats">
           <div className="grid gap-6 md:grid-cols-2">
             <Card>
                <CardHeader>
                  <CardTitle>Hours Distribution</CardTitle>
                  <CardDescription>Time spent per category</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}h`}
                      >
                        {stats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
             </Card>
             <Card>
                <CardHeader>
                  <CardTitle>Category Breakdown</CardTitle>
                  <CardDescription>Total hours calculated for {selectedDate}</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats}>
                      <XAxis dataKey="name" />
                      <YAxis label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
                      <Tooltip />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {stats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
             </Card>
           </div>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Interval Dialog */}
      <Dialog open={isAddingBlock} onOpenChange={setIsAddingBlock}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBlock?.id ? 'Edit Interval' : 'New Time Interval'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Time</Label>
                <Input 
                  type="time" 
                  value={editingBlock?.startTime || ""} 
                  onChange={e => setEditingBlock({ ...editingBlock, startTime: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>End Time</Label>
                <Input 
                  type="time" 
                  value={editingBlock?.endTime || ""} 
                  onChange={e => setEditingBlock({ ...editingBlock, endTime: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Activity</Label>
              <Input 
                placeholder="What are you doing?" 
                value={editingBlock?.activity || ""} 
                onChange={e => setEditingBlock({ ...editingBlock, activity: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select 
                value={editingBlock?.category || "Work"} 
                onValueChange={val => setEditingBlock({ ...editingBlock, category: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Work">Work</SelectItem>
                  <SelectItem value="Learning">Learning</SelectItem>
                  <SelectItem value="Health">Health</SelectItem>
                  <SelectItem value="Rest">Rest</SelectItem>
                  <SelectItem value="Social">Social</SelectItem>
                  <SelectItem value="Chores">Chores</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSaveBlock} className="w-full">
              <Save className="h-4 w-4 mr-2" /> Save Interval
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
