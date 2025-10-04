"use client"

import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

export type QuestionCardProps = {
  question: {
    id: string
    question: string
    options: Array<{ id: string; text: string }>
  }
  selectedOptionId?: string
  onSelect: (optionId: string) => void
}

export function QuestionCard({ question, selectedOptionId, onSelect }: QuestionCardProps) {
  return (
    <Card className="border">
      <CardContent className="space-y-4 p-4">
        <h2 className="text-lg font-medium text-pretty">{question.question}</h2>
        <RadioGroup value={selectedOptionId} onValueChange={onSelect} aria-label="Answer choices" className="space-y-2">
          {question.options.map((opt) => (
            <div
              key={opt.id}
              className={cn(
                "flex items-center gap-2 rounded-md border p-3",
                selectedOptionId === opt.id ? "border-primary" : "border-border",
              )}
            >
              <RadioGroupItem id={`${question.id}-${opt.id}`} value={opt.id} />
              <Label htmlFor={`${question.id}-${opt.id}`} className="cursor-pointer">
                {opt.text}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </CardContent>
    </Card>
  )
}
