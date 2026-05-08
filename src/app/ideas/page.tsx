
"use client"

import { useState, useRef, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Lightbulb, Sparkles, Loader2, Send, Camera, X, Image as ImageIcon } from "lucide-react"
import { aiSuggestIdeaElaboration } from "@/ai/flows/ai-suggest-idea-elaboration"
import { useToast } from "@/hooks/use-toast"
import { useFirestore, useUser, useCollection } from "@/firebase"
import { collection, addDoc, updateDoc, doc, serverTimestamp, query, orderBy } from "firebase/firestore"
import Image from "next/image"

export default function Ideas() {
  const { user } = useUser()
  const db = useFirestore()
  const { toast } = useToast()
  
  const [newTitle, setNewTitle] = useState("")
  const [newContent, setNewContent] = useState("")
  const [newImage, setNewImage] = useState<string | null>(null)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  const ideasQuery = useMemo(() => {
    if (!db || !user) return null
    return query(
      collection(db, `users/${user.uid}/ideas`),
      orderBy("createdAt", "desc")
    )
  }, [db, user])

  const { data: ideas = [], loading: loadingIdeas } = useCollection(ideasQuery)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setNewImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAddIdea = () => {
    if (!newTitle || !newContent || !user || !db) return
    setIsSubmitting(true)
    
    addDoc(collection(db, `users/${user.uid}/ideas`), {
      title: newTitle,
      content: newContent,
      imageUrl: newImage,
      createdAt: new Date().toISOString(),
      suggestion: null
    })

    setNewTitle("")
    setNewContent("")
    setNewImage(null)
    setIsSubmitting(false)
    toast({
      title: "Idea Saved",
      description: "Your spark of genius has been captured.",
    })
  }

  const getAISuggestion = async (ideaId: string, content: string) => {
    if (!user || !db) return
    setLoadingId(ideaId)
    try {
      const result = await aiSuggestIdeaElaboration({ idea: content })
      updateDoc(doc(db, `users/${user.uid}/ideas`, ideaId), {
        suggestion: result.suggestions
      })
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
          <CardDescription>What's on your mind? Capture text or images.</CardDescription>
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
          
          <div className="space-y-2">
            <Label>Visual Idea (Optional)</Label>
            <div className="flex items-center gap-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => fileInputRef.current?.click()}
                className="gap-2"
              >
                <Camera className="h-4 w-4" /> Take / Upload Image
              </Button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageChange} 
                className="hidden" 
                accept="image/*"
                capture="environment"
              />
              {newImage && (
                <div className="relative h-20 w-20 rounded-md overflow-hidden border">
                  <Image 
                    src={newImage} 
                    alt="Preview" 
                    fill 
                    className="object-cover"
                  />
                  <button 
                    onClick={() => setNewImage(null)}
                    className="absolute top-1 right-1 bg-background/80 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            onClick={handleAddIdea} 
            className="w-full gap-2" 
            disabled={!newTitle || !newContent || isSubmitting}
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Save Idea
          </Button>
        </CardFooter>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {ideas.map((idea) => (
          <Card key={idea.id} className="flex flex-col overflow-hidden">
            {idea.imageUrl && (
              <div className="relative h-48 w-full">
                <Image 
                  src={idea.imageUrl} 
                  alt={idea.title} 
                  fill 
                  className="object-cover"
                />
              </div>
            )}
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{idea.title}</CardTitle>
                <Lightbulb className="h-4 w-4 text-primary" />
              </div>
              <CardDescription>{new Date(idea.createdAt).toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <p className="text-sm whitespace-pre-wrap">{idea.content}</p>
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
        {ideas.length === 0 && !loadingIdeas && (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            <Lightbulb className="h-12 w-12 mx-auto opacity-20 mb-4" />
            <p>No ideas stored yet. Start by adding one above!</p>
          </div>
        )}
        {loadingIdeas && (
          <div className="col-span-full py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          </div>
        )}
      </div>
    </div>
  )
}
