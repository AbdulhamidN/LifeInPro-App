"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import { PlusCircle, Target, CheckCircle2 } from "lucide-react"

const initialPlans = [
  { 
    id: 1, 
    title: "Launch LifePro App", 
    progress: 75, 
    tasks: [
      { id: 101, text: "Define requirements", completed: true },
      { id: 102, text: "Design UI mockups", completed: true },
      { id: 103, text: "Build core components", completed: true },
      { id: 104, text: "Deploy to production", completed: false },
    ]
  },
  { 
    id: 2, 
    title: "Half Marathon Training", 
    progress: 40, 
    tasks: [
      { id: 201, text: "Weekly long run", completed: true },
      { id: 202, text: "Cross training", completed: false },
    ]
  }
]

export default function Plans() {
  const [plans, setPlans] = useState(initialPlans)

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Plans & Goals</h1>
          <p className="text-muted-foreground">Create and track your life objectives.</p>
        </div>
        <Button className="gap-2">
          <PlusCircle className="h-4 w-4" /> New Plan
        </Button>
      </div>

      <div className="grid gap-6">
        {plans.map((plan) => (
          <Card key={plan.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="space-y-1">
                <CardTitle>{plan.title}</CardTitle>
                <CardDescription>Status: In Progress</CardDescription>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold">{plan.progress}%</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <Progress value={plan.progress} className="h-2" />
              <div className="grid gap-4">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Tasks
                </h4>
                <div className="space-y-2">
                  {plan.tasks.map((task) => (
                    <div key={task.id} className="flex items-center space-x-2">
                      <Checkbox checked={task.completed} id={`task-${task.id}`} />
                      <label 
                        htmlFor={`task-${task.id}`}
                        className={`text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${task.completed ? 'line-through text-muted-foreground' : ''}`}
                      >
                        {task.text}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}