"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Bar, 
  BarChart, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip,
  Cell,
  Pie,
  PieChart
} from "recharts"

const dailyData = [
  { name: "Work", value: 45 },
  { name: "Learning", value: 20 },
  { name: "Fitness", value: 10 },
  { name: "Sleep", value: 25 },
]

const weeklyData = [
  { day: "Mon", hours: 8.5 },
  { day: "Tue", hours: 7.2 },
  { day: "Wed", hours: 9.1 },
  { day: "Thu", hours: 6.8 },
  { day: "Fri", hours: 7.5 },
  { day: "Sat", hours: 4.2 },
  { day: "Sun", hours: 3.1 },
]

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#6366f1']

export default function TimeTracking() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Time Tracking</h1>
        <p className="text-muted-foreground">Analyze how you spend your most valuable resource.</p>
      </div>

      <Tabs defaultValue="daily" className="space-y-4">
        <TabsList>
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
          <TabsTrigger value="yearly">Yearly</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Activity Distribution</CardTitle>
                <CardDescription>Today's breakdown by category percentage.</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dailyData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {dailyData.map((entry, index) => (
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
                <CardTitle>Daily Summary</CardTitle>
                <CardDescription>A qualitative review of your day.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-md bg-muted p-4">
                  <p className="text-sm">"Focused heavily on deep work today. Productivity was high in the morning but dipped after lunch. Need to schedule better breaks."</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Productivity Score</span>
                    <span className="font-bold">8.5/10</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Focused Hours</span>
                    <span className="font-bold">6h 15m</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="weekly" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Usage</CardTitle>
              <CardDescription>Hours spent on activities over the past 7 days.</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="hours" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monthly">
           <Card>
            <CardHeader>
              <CardTitle>Monthly Progress</CardTitle>
              <CardDescription>Summary of time usage for the current month.</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="grid gap-4 md:grid-cols-3">
                 <div className="p-4 rounded-lg border text-center">
                   <p className="text-sm text-muted-foreground">Total Hours</p>
                   <p className="text-2xl font-bold">186h</p>
                 </div>
                 <div className="p-4 rounded-lg border text-center">
                   <p className="text-sm text-muted-foreground">Top Activity</p>
                   <p className="text-2xl font-bold">Deep Work</p>
                 </div>
                 <div className="p-4 rounded-lg border text-center">
                   <p className="text-sm text-muted-foreground">Goal Met %</p>
                   <p className="text-2xl font-bold">92%</p>
                 </div>
               </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="yearly">
          <Card>
            <CardHeader>
              <CardTitle>Yearly Trends</CardTitle>
              <CardDescription>Overview of progress across the year.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center h-[200px]">
              <p className="text-muted-foreground">Cumulative yearly data visualization will appear here as the year progresses.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}