export type QuizQuestion = {
  id: string
  question: string
  options: { id: string; text: string }[]
  correctOptionId: string
}

export async function generateQuiz(topic: string): Promise<QuizQuestion[]> {
  const res = await fetch("/api/quiz", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic }),
  })
  if (!res.ok) {
    const msg = await safeErrorMessage(res)
    throw new Error(msg || "Failed to generate quiz.")
  }
  const data = await res.json()
  return data.questions as QuizQuestion[]
}

export async function getFeedback(input: { topic: string; score: number; total: number }): Promise<string> {
  const res = await fetch("/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    const msg = await safeErrorMessage(res)
    throw new Error(msg || "Failed to generate feedback.")
  }
  const data = await res.json()
  return data.message as string
}

async function safeErrorMessage(res: Response) {
  try {
    const j = await res.json()
    return j?.error || j?.message
  } catch {
    return undefined
  }
}
