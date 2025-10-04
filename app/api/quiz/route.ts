import { NextResponse } from "next/server"
import { generateText } from "ai"
import { z } from "zod"

const OptionSchema = z.object({
  id: z.string(), // prefer "A" | "B" | "C" | "D"
  text: z.string().min(1),
})

const QuestionSchema = z.object({
  id: z.string(),
  question: z.string().min(5),
  options: z.array(OptionSchema).length(4),
  correctOptionId: z.string(),
})

const QuizSchema = z.object({
  topic: z.string(),
  questions: z.array(QuestionSchema).length(5),
})

function extractJSON(text: string): any | null {
  // Try to find a JSON block in the text
  const match = text.match(/\{[\s\S]*\}$/) || text.match(/\{[\s\S]*\}/)
  if (!match) return null
  try {
    return JSON.parse(match[0])
  } catch {
    // attempt to strip code fences
    const fenced = text.replace(/```json|```/g, "")
    try {
      return JSON.parse(fenced)
    } catch {
      return null
    }
  }
}

function buildPrompt(topic: string) {
  return `
You are a quiz generator. Produce exactly 5 multiple-choice questions about "${topic}".

Rules:
- Output MUST be a single valid JSON object only. No prose, no markdown.
- Each question must have exactly 4 options with ids "A","B","C","D".
- Include the correctOptionId for each question.
- Keep questions concise and clear at a beginner-to-intermediate level.

JSON Schema:
{
  "topic": string,
  "questions": [
    {
      "id": string,
      "question": string,
      "options": [{ "id": "A"|"B"|"C"|"D", "text": string }],
      "correctOptionId": "A"|"B"|"C"|"D"
    },
    ...
  ]
}

Example:
{
  "topic": "Sample",
  "questions": [
    {
      "id": "q1",
      "question": "What is 2 + 2?",
      "options": [
        { "id": "A", "text": "3" },
        { "id": "B", "text": "4" },
        { "id": "C", "text": "5" },
        { "id": "D", "text": "22" }
      ],
      "correctOptionId": "B"
    },
    {
      "id": "q2",
      "question": "Which is a mammal?",
      "options": [
        { "id": "A", "text": "Shark" },
        { "id": "B", "text": "Salmon" },
        { "id": "C", "text": "Dolphin" },
        { "id": "D", "text": "Trout" }
      ],
      "correctOptionId": "C"
    }
  ]
}
`.trim()
}

export async function POST(req: Request) {
  try {
    const { topic } = await req.json()
    if (!topic || typeof topic !== "string") {
      return NextResponse.json({ error: "Missing or invalid topic" }, { status: 400 })
    }

    let lastErr: unknown = null
    for (let attempt = 0; attempt < 3; attempt++) {
      const { text } = await generateText({
        model: "openai/gpt-5-mini",
        prompt:
          attempt === 0
            ? buildPrompt(topic)
            : `${buildPrompt(topic)}\nIMPORTANT: Previous attempt was invalid JSON. Return ONLY valid JSON now.`,
      })

      const json = extractJSON(text)
      if (!json) {
        lastErr = new Error("Malformed JSON in AI response")
        continue
      }

      const parsed = QuizSchema.safeParse(json)
      if (!parsed.success) {
        lastErr = parsed.error
        continue
      }

      // Basic sanity check: ensure ids present
      const questions = parsed.data.questions.map((q, idx) => ({
        id: q.id || `q${idx + 1}`,
        question: q.question,
        options: q.options,
        correctOptionId: q.correctOptionId,
      }))

      return NextResponse.json({
        topic: parsed.data.topic,
        questions,
      })
    }

    return NextResponse.json({ error: "Failed to generate a valid quiz. Please try again." }, { status: 502 })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Unexpected error" }, { status: 500 })
  }
}
