import { NextResponse } from "next/server"
import { generateText } from "ai"
import { z } from "zod"

const FeedbackSchema = z.object({
  message: z.string().min(10),
})

function extractJSON(text: string): any | null {
  const match = text.match(/\{[\s\S]*\}$/) || text.match(/\{[\s\S]*\}/)
  if (!match) return null
  try {
    return JSON.parse(match[0])
  } catch {
    const fenced = text.replace(/```json|```/g, "")
    try {
      return JSON.parse(fenced)
    } catch {
      return null
    }
  }
}

function buildPrompt(params: { topic: string; score: number; total: number }) {
  const { topic, score, total } = params
  return `
You are a tutor. Create a short, encouraging feedback message for a quiz.

Requirements:
- Context: topic="${topic}", score=${score}, total=${total}
- Tone: supportive, actionable next steps
- Length: 2-4 sentences
- Output: ONLY valid JSON with shape: { "message": string }

Return JSON only.
`.trim()
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const topic = typeof body?.topic === "string" ? body.topic : "General Knowledge"
    const score = Number(body?.score ?? 0)
    const total = Number(body?.total ?? 0)

    let lastErr: unknown = null
    for (let attempt = 0; attempt < 2; attempt++) {
      const { text } = await generateText({
        model: "openai/gpt-5-mini",
        prompt:
          attempt === 0
            ? buildPrompt({ topic, score, total })
            : `${buildPrompt({ topic, score, total })}\nIMPORTANT: Previous output was invalid. Return ONLY valid JSON now.`,
      })

      const json = extractJSON(text)
      if (!json) {
        lastErr = new Error("Malformed JSON in AI response")
        continue
      }
      const parsed = FeedbackSchema.safeParse(json)
      if (!parsed.success) {
        lastErr = parsed.error
        continue
      }
      return NextResponse.json(parsed.data)
    }

    return NextResponse.json({ error: "Failed to generate feedback." }, { status: 502 })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Unexpected error" }, { status: 500 })
  }
}
