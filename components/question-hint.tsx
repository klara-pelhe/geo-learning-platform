"use client";

import { useId, useState } from "react";
import { Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";

export function QuestionHint({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const hintId = useId();

  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-expanded={open}
        aria-controls={hintId}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
      >
        <Lightbulb aria-hidden="true" />
        {open ? "Hide hint" : "Show hint"}
      </Button>
      <p id={hintId} hidden={!open} className="quiz-hint-text">
        {text}
      </p>
    </>
  );
}
