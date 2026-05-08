"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Lightbulb, Sparkles, Loader2, Send } from "lucide-react"
import { aiSuggestIdeaElaboration } from "@/ai/flows/ai-suggest-idea-elaboration"
import { useToast } from "@/hooks/use-toast"

export default function Ideas() {
  const [ideas, setIdeas] = useState<{ id: number; title: string; content: string; suggestion?: string }[]>([])
  const [newTitle, setNewTitle] = useState("")
  const [newContent, setNewContent] = useState("")
  const [loadingId, setLoadingId] = useState<number | null>(null)
  const { toast } = useToast()

  const addIdea = () => {
    if (!newTitle || !newContent) return
    const newIdea = {
      id: Date.now(),
      title: newTitle,
      content: newContent,
    }
    setIdeas([newIdea, ...ideas])
    setNewTitle("")
    setNewContent("")
  }

  const getAISuggestion = async (id: number, content: string) => {
    setLoadingId(id)
    try {
      const result = await aiSuggestIdeaElaboration({ idea: content })
      setIdeas(ideas.map(idea => 
        idea.id === id ? { ...idea, suggestion: result.suggestions } : idea
      ))
      toast({
        title: "AI Suggestions Ready",
        description: "We've elaborated on your idea!",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not generate suggestion at this time.",
      })
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Idea Board</h1>
        <p className="text-muted-foreground">Capture your sparks of genius and let AI help you expand them.</p>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-lg">New Idea</CardTitle>
          <CardDescription>What's on your mind? Describe it simply.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Idea Title</Label>
            <Input 
              id="title" 
              placeholder="E.g., Sustainable Packaging Startup" 
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content">Description</Label>
            <Textarea 
              id="content" 
              placeholder="Expand on your initial thought..." 
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={addIdea} className="w-full gap-2">
            <Send className="h-4 w-4" /> Save Idea
          </Button>
        </CardFooter>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {ideas.map((idea) => (
          <Card key={idea.id} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{idea.title}</CardTitle>
                <Lightbulb className="h-4 w-4 text-primary" />
              </div>
              <CardDescription>{new Date(idea.id).toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <p className="text-sm">{idea.content}</p>
              {idea.suggestion && (
                <div className="rounded-lg border bg-accent/50 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
                    <Sparkles className="h-3 w-3" /> AI Elaboration
                  </div>
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{idea.suggestion}</p>
                </div>
              )}
            </CardContent>
            <CardFooter className="pt-0">
              <Button 
                variant="outline" 
                className="w-full gap-2 text-xs" 
                onClick={() => getAISuggestion(idea.id, idea.content)}
                disabled={loadingId === idea.id}
              >
                {loadingId === idea.id ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3" />
                )}
                {idea.suggestion ? "Refresh Suggestion" : "Elaborate with AI"}
              </Button>
            </CardFooter>
          </Card>
        ))}
        {ideas.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            <Lightbulb className="h-12 w-12 mx-auto opacity-20 mb-4" />
            <p>No ideas stored yet. Start by adding one above!</p>
          </div>
        )}
      </div>
    </div>
  )
}