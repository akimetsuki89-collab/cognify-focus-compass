import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export interface GenQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["questions"],
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["question", "options", "answer", "explanation"],
        properties: {
          question: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          answer: { type: "integer", description: "0-based index of the correct option" },
          explanation: { type: "string" },
        },
      },
    },
  },
} as const;

export const generateTopicQuiz = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ topic: z.string().trim().min(2).max(200), count: z.number().int().min(3).max(15), level: z.enum(["easy", "medium", "hard"]) }).parse(d),
  )
  .handler(async ({ data }): Promise<{ questions: GenQuestion[]; error: string | null }> => {
    try {
      const { generateResponse } = await import("@lovable.dev/ai-gateway");
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions:
          "You write accurate multiple-choice self-test questions for students. Each question has exactly 4 options and one correct answer. Test understanding, not trivia. Keep explanations to 1-2 sentences.",
        input: `Topic: ${data.topic}\nDifficulty: ${data.level}\nNumber of questions: ${data.count}`,
        text: { format: { type: "json_schema", name: "quiz", strict: true, schema } },
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const out = (res as any).output as { type: string; content?: { type: string; text?: string }[] }[] | undefined;
      const text = out?.flatMap((o) => o.content ?? []).find((c) => c.type === "output_text")?.text;
      if (!text) return { questions: [], error: "The AI returned no questions. Try again." };
      const parsed = JSON.parse(text) as { questions: GenQuestion[] };
      const questions = parsed.questions.filter((q) => q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length);
      return { questions, error: null };
    } catch (e) {
      console.error("quiz generation failed", e);
      const name = (e as Error)?.name ?? "";
      if (name.includes("PaymentRequired")) return { questions: [], error: "AI credits are used up for this workspace." };
      if (name.includes("RateLimit")) return { questions: [], error: "Too many requests right now — wait a moment and try again." };
      return { questions: [], error: "Couldn't generate questions. Please try again." };
    }
  });
