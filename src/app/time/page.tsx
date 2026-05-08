
"use client"

import { useState, useMemo, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Clock, Plus, AlertTriangle, CheckCircle2, Calendar as CalendarIcon, Save } from "lucide-react"
import { useFirestore, useUser, useDoc, useCollection } from "@/firebase"
import { doc, setDoc, collection, query, where, Timestamp } from "firebase/firestore"
import { format, startOfToday, addHours, startOfHour } from "date-fns"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie } from "recharts"

const HOURS = Array.from({ length: 24 }, (_, i) => i)

export default function TimeTracking() {
  const { user } = useUser()
  const db = useFirestore()
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"))
  const [editingBlock, setEditingBlock] = useState<{ hour: number; activity: string; category: string } | null>(null)

  const schedulePath = user ? `users/${user.uid}/schedules/${selectedDate}` : null
  const { data: schedule, loading } = useDoc(schedulePath)

  const blocks = useMemo(() => {
    const existingBlocks = schedule?.blocks || []
    return HOURS.map(h => {
      const found = existingBlocks.find((b: any) => b.hour === h)
      return found || { hour: h, activity: "", category: "Unscheduled", isCompleted: false }
    })
  }, [schedule])

  const unscheduledHours = useMemo(() => {
    return blocks.filter(b => !b.activity || b.category === "Unscheduled").map(b => b.hour)
  }, [blocks])

  const stats = useMemo(() => {
    const categories: Record<string, number> = {}
    blocks.forEach(b => {
      if (b.activity) {
        categories[b.category] = (categories[b.category] || 0) + 1
      }
    })
    return Object.entries(categories).map(([name, value]) => ({ name, value }))
  }, [blocks])

  const handleSaveBlock = () => {
    if (!editingBlock || !user || !db) return
    
    const newBlocks = blocks.map(b => 
      b.hour === editingBlock.hour ? { ...b, ...editingBlock } : b
    )

    setDoc(doc(db, `users/${user.uid}/schedules/${selectedDate}`), {
      date: selectedDate,
      blocks: newBlocks
    }, { merge: true })
    
    setEditingBlock(null)
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#8b5cf6']

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Time OS</h1>
          <p className="text-muted-foreground">Schedule every hour. Eliminate gaps.</p>
        </div>
        <div className="flex items-center gap-2">
          <Input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-40"
          />
        </div>
      </div>

      {unscheduledHours.length > 0 && (
        <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Unscheduled Time Detected</AlertTitle>
          <AlertDescription>
            You have {unscheduledHours.length} unscheduled hours today: {unscheduledHours.join(", ")}. Fill them now!
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="schedule" className="space-y-4">
        <TabsList>
          <TabsTrigger value="schedule">Daily Schedule</TabsTrigger>
          <TabsTrigger value="review">End-of-Day Review</TabsTrigger>
          <TabsTrigger value="stats">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {blocks.map((block) => (
            <Card key={block.hour} className={`relative overflow-hidden transition-all hover:shadow-md ${block.activity ? 'border-primary/20' : 'border-dashed'}`}>
              <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-center">
                  <Badge variant="outline" className="text-[10px]">
                    {format(addHours(startOfToday(), block.hour), "hh:00 a")}
                  </Badge>
                  {block.activity ? (
                    <Badge className={block.isCompleted ? "bg-emerald-500" : "bg-primary"}>
                      {block.category}
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="bg-muted text-muted-foreground">Gaps</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                {editingBlock?.hour === block.hour ? (
                  <div className="space-y-3 mt-2">
                    <Input 
                      placeholder="What are you doing?" 
                      value={editingBlock.activity}
                      onChange={e => setEditingBlock({...editingBlock, activity: e.target.value})}
                      autoFocus
                    />
                    <select 
                      className="w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
                      value={editingBlock.category}
                      onChange={e => setEditingBlock({...editingBlock, category: e.target.value})}
                    >
                      <option value="Work">Work</option>
                      <option value="Learning">Learning</option>
                      <option value="Health">Health</option>
                      <option value="Rest">Rest</option>
                      <option value="Chores">Chores</option>
                      <option value="Social">Social</option>
                    </select>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleSaveBlock} className="flex-1"><Save className="h-4 w-4 mr-2" />Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingBlock(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div 
                    className="cursor-pointer py-2 group"
                    onClick={() => setEditingBlock({ hour: block.hour, activity: block.activity || "", category: block.category || "Work" })}
                  >
                    <p className={`text-sm ${block.activity ? 'font-medium' : 'text-muted-foreground italic'}`}>
                      {block.activity || "Empty slot - click to schedule"}
                    </p>
                    <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="link" size="sm" className="p-0 h-auto text-xs">Edit schedule</Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="review">
          <Card>
            <CardHeader>
              <CardTitle>Daily Time Audit</CardTitle>
              <CardDescription>Review hours spent per category for {selectedDate}</CardDescription>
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
            <CardFooter className="flex justify-between border-t p-6">
              <div className="text-sm">
                <p className="font-bold">Total Hours Scheduled: {blocks.filter(b => b.activity).length}</p>
                <p className="text-muted-foreground">Target: 24h</p>
              </div>
              <Button variant="outline">Finalize Daily Review</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="stats">
           <div className="grid gap-4 md:grid-cols-2">
             <Card>
                <CardHeader><CardTitle>Distribution</CardTitle></CardHeader>
                <CardContent className="h-[250px]">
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
                <CardHeader><CardTitle>Productivity Score</CardTitle></CardHeader>
                <CardContent className="flex flex-col items-center justify-center p-12">
                   <div className="text-6xl font-black text-primary">
                    {Math.round((blocks.filter(b => b.activity).length / 24) * 100)}%
                   </div>
                   <p className="text-muted-foreground mt-2">Schedule Coverage</p>
                </CardContent>
             </Card>
           </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
