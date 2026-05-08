import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { 
  Clock, 
  Target, 
  Wallet, 
  Calendar, 
  GraduationCap, 
  ArrowUpRight,
  TrendingUp,
  AlertCircle
} from "lucide-react"

export default function Dashboard() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here is what's happening today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Time Used</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">65%</div>
            <Progress value={65} className="mt-3 h-2" />
            <p className="mt-2 text-xs text-muted-foreground">
              +5% from yesterday
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Remaining</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">ETB 1,240.50</div>
            <p className="mt-2 text-xs text-muted-foreground">
              Monthly limit: ETB 2,500
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Course Progress</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">82%</div>
            <Progress value={82} className="mt-3 h-2" />
            <p className="mt-2 text-xs text-muted-foreground">
              2 courses in progress
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Plans</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4</div>
            <p className="mt-2 text-xs text-muted-foreground">
              1 due this week
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Upcoming Events</CardTitle>
            <CardDescription>You have 3 events coming up in the next 7 days.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              <div className="flex items-center">
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">Project Presentation</p>
                  <p className="text-sm text-muted-foreground">Due in 3 days</p>
                </div>
                <div className="ml-auto font-medium text-destructive flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" /> 3 days left
                </div>
              </div>
              <div className="flex items-center">
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">Monthly Review</p>
                  <p className="text-sm text-muted-foreground">Thursday at 10:00 AM</p>
                </div>
                <div className="ml-auto font-medium">In 5 days</div>
              </div>
              <div className="flex items-center">
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">Subscription Renewal</p>
                  <p className="text-sm text-muted-foreground">Saturday</p>
                </div>
                <div className="ml-auto font-medium">In 7 days</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border p-3 flex gap-3 items-start">
              <TrendingUp className="h-5 w-5 text-emerald-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Time Efficiency Up</p>
                <p className="text-xs text-muted-foreground">You spent 12% more time on focused learning this week compared to last.</p>
              </div>
            </div>
            <div className="rounded-lg border p-3 flex gap-3 items-start">
              <ArrowUpRight className="h-5 w-5 text-blue-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Goal Streak</p>
                <p className="text-xs text-muted-foreground">"Morning Routine" plan has been completed for 5 consecutive days!</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
