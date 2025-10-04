"use client"
import { Card, CardContent } from "@/components/ui/card"
import { useQuiz } from "@/context/quiz-context"

export function Results() {
  const { topic, score, questions, feedback } = useQuiz()

  return (
    <Card className="border">
      <CardContent className="space-y-4 p-4">
        <div>
          <h2 className="text-xl font-semibold">Score</h2>
          <p className="text-muted-foreground">
            You scored {score} out of {questions.length} on {topic || "the quiz"}.
          </p>
        </div>
        <div className="rounded-md border p-4">
          <h3 className="font-medium">Personalized Feedback</h3>
          <p className="mt-2">{feedback || "Great job!"}</p>
        </div>
      </CardContent>
    </Card>
  )
}
