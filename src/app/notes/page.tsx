"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Search, Calendar as CalendarIcon, FileText, Bell } from "lucide-react"

const initialNotes = [
  { id: 1, title: "Meeting with Design Team", date: "2024-03-20", content: "Discussed the new color palette and typography for the landing page." },
  { id: 2, title: "Book Recommendations", date: "2024-03-18", content: "1. Atomic Habits\n2. Deep Work\n3. The Psychology of Money" },
]

export default function Notes() {
  const [notes, setNotes] = useState(initialNotes)
  const [isAdding, setIsAdding] = useState(false)

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notes</h1>
          <p className="text-muted-foreground">Store your thoughts and set reminders.</p>
        </div>
        <Button onClick={() => setIsAdding(true)} className="gap-2">
          <Plus className="h-4 w-4" /> New Note
        </Button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search notes..." className="pl-10" />
        </div>
        <Button variant="outline" className="gap-2">
          <Bell className="h-4 w-4" /> Reminders
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isAdding && (
          <Card className="border-primary">
             <CardHeader className="pb-2">
               <Input placeholder="Title" className="border-none p-0 text-lg font-bold focus-visible:ring-0" />
             </CardHeader>
             <CardContent className="space-y-4">
               <Textarea placeholder="Write your note here..." className="border-none p-0 focus-visible:ring-0 min-h-[150px] resize-none" />
               <div className="flex justify-end gap-2">
                 <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>Cancel</Button>
                 <Button size="sm">Save Note</Button>
               </div>
             </CardContent>
          </Card>
        )}
        {notes.map((note) => (
          <Card key={note.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{note.title}</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </div>
              <CardDescription className="flex items-center gap-1 text-[10px]">
                <CalendarIcon className="h-3 w-3" /> {note.date}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                {note.content}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}