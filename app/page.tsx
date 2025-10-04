"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { QuizProvider, useQuiz } from "@/context/quiz-context"
import { TopicSelector } from "@/components/quiz/topic-selector"
import { QuestionCard } from "@/components/quiz/question-card"
import { ProgressBar } from "@/components/quiz/progress-bar"
import { Results } from "@/components/quiz/results"

function QuizFlow() {
  const { toast } = useToast()
  const { stage, topic, questions, currentIndex, answers, isLoading, startQuiz, selectAnswer, next, prev, submit } =
    useQuiz()

  const total = questions.length
  const answered = Object.keys(answers).length
  const currentQ = questions[currentIndex]

  return (
    <main className="mx-auto max-w-2xl p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">
            {stage === "topic" && "Choose a Topic"}
            {stage === "loading" && "Generating your quiz"}
            {stage === "quiz" && (topic ? `${topic} Quiz` : "Quiz")}
            {stage === "result" && "Your Results"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {stage === "topic" && (
            <TopicSelector
              onStart={async (t) => {
                try {
                  await startQuiz(t)
                } catch (e: any) {
                  toast({
                    title: "Failed to generate quiz",
                    description: typeof e?.message === "string" ? e.message : "Please try again.",
                    variant: "destructive",
                  })
                }
              }}
            />
          )}

          {stage === "loading" && (
            <div className="flex items-center justify-center py-16">
              <div
                className="animate-spin rounded-full border-4 border-muted-foreground/30 border-t-primary h-10 w-10"
                aria-label="Loading"
                role="status"
              />
              <span className="sr-only">Loading...</span>
            </div>
          )}

          {stage === "quiz" && currentQ && (
            <div className="space-y-4">
              <ProgressBar current={currentIndex + 1} total={total} />
              <QuestionCard
                key={currentQ.id}
                question={currentQ}
                selectedOptionId={answers[currentQ.id]}
                onSelect={(optionId) => selectAnswer(currentQ.id, optionId)}
              />
              <div className="flex items-center justify-between">
                <Button variant="secondary" onClick={prev} disabled={currentIndex === 0}>
                  Previous
                </Button>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {answered}/{total} answered
                  </span>
                  {currentIndex < total - 1 ? (
                    <Button onClick={next} disabled={!answers[currentQ.id]}>
                      Next
                    </Button>
                  ) : (
                    <Button onClick={submit} disabled={answered < total || isLoading}>
                      {isLoading ? "Submitting…" : "Submit"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {stage === "result" && <Results />}
        </CardContent>
      </Card>
    </main>
  )
}

export default function Page() {
  return (
    <QuizProvider>
      <QuizFlow />
    </QuizProvider>
  )
}
