"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Bell, Clock, AlertTriangle } from "lucide-react"

const events = [
  { id: 1, title: "Product Launch", date: "2024-03-25", time: "09:00 AM", type: "Work", importance: "High" },
  { id: 2, title: "Dentist Appointment", date: "2024-03-22", time: "02:30 PM", type: "Personal", importance: "Medium" },
  { id: 3, title: "Team Lunch", date: "2024-03-24", time: "12:00 PM", type: "Social", importance: "Low" },
]

export default function Events() {
  const getDaysRemaining = (dateStr: string) => {
    const diff = new Date(dateStr).getTime() - new Date().getTime()
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Events</h1>
        <p className="text-muted-foreground">Keep track of important dates and deadlines.</p>
      </div>

      <div className="grid gap-6">
        <Card className="border-orange-200 bg-orange-50/30">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <CardTitle className="text-orange-900">Immediate Attention</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {events.filter(e => getDaysRemaining(e.date) <= 3).map(event => (
              <div key={event.id} className="flex items-center justify-between p-4 rounded-lg bg-white border border-orange-100 shadow-sm">
                <div>
                  <h4 className="font-bold text-orange-900">{event.title}</h4>
                  <p className="text-sm text-orange-700">{event.date} at {event.time}</p>
                </div>
                <Badge variant="destructive" className="animate-pulse">
                  {getDaysRemaining(event.date)} days left
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <Card key={event.id} className="relative overflow-hidden">
               <div className={`absolute top-0 left-0 w-1 h-full ${event.type === 'Work' ? 'bg-blue-500' : event.type === 'Personal' ? 'bg-emerald-500' : 'bg-purple-500'}`} />
               <CardHeader className="pb-2">
                 <div className="flex justify-between items-start">
                   <CardTitle className="text-lg">{event.title}</CardTitle>
                   <Badge variant="outline">{event.type}</Badge>
                 </div>
                 <CardDescription className="flex items-center gap-1">
                   <Calendar className="h-3 w-3" /> {event.date}
                 </CardDescription>
               </CardHeader>
               <CardContent className="space-y-4">
                 <div className="flex items-center gap-2 text-sm text-muted-foreground">
                   <Clock className="h-4 w-4" /> {event.time}
                 </div>
                 <div className="flex items-center gap-2 text-sm text-muted-foreground">
                   <Bell className="h-4 w-4" /> Reminders set: Daily, 3d before
                 </div>
               </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}