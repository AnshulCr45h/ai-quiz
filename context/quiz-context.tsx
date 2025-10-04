"use client"

import type React from "react"
import { createContext, useCallback, useContext, useMemo, useState } from "react"
import { generateQuiz, type QuizQuestion, getFeedback } from "@/lib/ai-service"

type Stage = "topic" | "loading" | "quiz" | "result"

type QuizState = {
  stage: Stage
  topic: string | null
  questions: QuizQuestion[]
  currentIndex: number
  answers: Record<string, string> // questionId -> optionId
  isLoading: boolean
  score: number
  feedback: string | null
}

type QuizActions = {
  startQuiz: (topic: string) => Promise<void>
  selectAnswer: (questionId: string, optionId: string) => void
  next: () => void
  prev: () => void
  submit: () => Promise<void>
}

const QuizCtx = createContext<(QuizState & QuizActions) | null>(null)

export function QuizProvider({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<Stage>("topic")
  const [topic, setTopic] = useState<string | null>(null)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)

  const startQuiz = useCallback(async (t: string) => {
    setIsLoading(true)
    setStage("loading")
    setTopic(t)
    setAnswers({})
    setCurrentIndex(0)
    setScore(0)
    setFeedback(null)
    try {
      const qs = await generateQuiz(t)
      setQuestions(qs)
      setStage("quiz")
    } finally {
      setIsLoading(false)
    }
  }, [])

  const selectAnswer = useCallback((qid: string, oid: string) => {
    setAnswers((prev) => ({ ...prev, [qid]: oid }))
  }, [])

  const next = useCallback(() => {
    setCurrentIndex((i) => i + 1)
  }, [])

  const prev = useCallback(() => {
    setCurrentIndex((i) => Math.max(0, i - 1))
  }, [])

  const submit = useCallback(async () => {
    // compute score
    let s = 0
    for (const q of questions) {
      if (answers[q.id] && answers[q.id] === q.correctOptionId) s++
    }
    setScore(s)
    setIsLoading(true)
    try {
      const fb = await getFeedback({
        topic: topic || "General Knowledge",
        score: s,
        total: questions.length,
      })
      setFeedback(fb)
      setStage("result")
    } finally {
      setIsLoading(false)
    }
  }, [answers, questions, topic])

  const value = useMemo(
    () => ({
      stage,
      topic,
      questions,
      currentIndex,
      answers,
      isLoading,
      score,
      feedback,
      startQuiz,
      selectAnswer,
      next,
      prev,
      submit,
    }),
    [
      stage,
      topic,
      questions,
      currentIndex,
      answers,
      isLoading,
      score,
      feedback,
      startQuiz,
      selectAnswer,
      next,
      prev,
      submit,
    ],
  )

  return <QuizCtx.Provider value={value}>{children}</QuizCtx.Provider>
}

export function useQuiz() {
  const ctx = useContext(QuizCtx)
  if (!ctx) throw new Error("useQuiz must be used within QuizProvider")
  return ctx
}
