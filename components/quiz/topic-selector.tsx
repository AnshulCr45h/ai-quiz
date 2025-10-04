"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const PRESETS = ["Wellness", "Tech Trends", "World History", "Science Basics", "Art & Culture"]

export function TopicSelector({ onStart }: { onStart: (topic: string) => void | Promise<void> }) {
  const [custom, setCustom] = useState("")
  const topics = useMemo(() => PRESETS, [])

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {topics.map((t) => (
          <Button key={t} variant="outline" onClick={() => onStart(t)} aria-label={`Start ${t} quiz`}>
            {t}
          </Button>
        ))}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="custom-topic">Or enter a custom topic</Label>
        <div className="flex items-center gap-2">
          <Input
            id="custom-topic"
            placeholder="e.g., Renewable Energy"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
          />
          <Button onClick={() => custom.trim() && onStart(custom.trim())} disabled={!custom.trim()}>
            Start
          </Button>
        </div>
      </div>
    </div>
  )
}
