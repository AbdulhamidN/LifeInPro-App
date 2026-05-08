"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { GraduationCap, BookOpen, Clock } from "lucide-react"

const courses = [
  { 
    id: 1, 
    title: "Full-Stack Development with Next.js", 
    provider: "Platform X",
    progress: 85,
    lessons: 42,
    completed: 36,
    weeklyTarget: "5 lessons",
    weeklyActual: "4 lessons"
  },
  { 
    id: 2, 
    title: "Advanced UX Design Principles", 
    provider: "Design Academy",
    progress: 20,
    lessons: 20,
    completed: 4,
    weeklyTarget: "3 lessons",
    weeklyActual: "2 lessons"
  }
]

export default function Learning() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Learning Progress</h1>
        <p className="text-muted-foreground">Monitor your educational journey and course completions.</p>
      </div>

      <div className="grid gap-6">
        {courses.map((course) => (
          <Card key={course.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary" />
                  <CardTitle>{course.title}</CardTitle>
                </div>
                <CardDescription>{course.provider}</CardDescription>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground mb-1">Weekly Goal Status</p>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${parseInt(course.weeklyActual) >= parseInt(course.weeklyTarget) ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                  {course.weeklyActual} / {course.weeklyTarget}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Overall Progress</span>
                  <span className="font-bold">{course.progress}%</span>
                </div>
                <Progress value={course.progress} className="h-2" />
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 rounded-lg border bg-muted/30">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Lessons</p>
                  <p className="text-lg font-bold">{course.completed} / {course.lessons}</p>
                </div>
                <div className="p-3 rounded-lg border bg-muted/30">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Time Spent</p>
                  <p className="text-lg font-bold">12h 40m</p>
                </div>
                <div className="p-3 rounded-lg border bg-muted/30">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Next Lesson</p>
                  <p className="text-sm font-medium truncate">Server Components</p>
                </div>
                <div className="p-3 rounded-lg border bg-muted/30">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Certificate</p>
                  <p className="text-sm font-medium">Coming Soon</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}