import { createOpenAI } from "@ai-sdk/openai";
import { z } from "zod";

export const requestSchema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant", "system"]), content: z.string().max(8000) })).min(1).max(30),
  persona: z.enum(["tutor", "socratic", "researcher"]),
  systemPrompt: z.string().max(2000).optional(),
  model: z.enum(["gpt-4o-mini", "gpt-4.1-mini"]),
  temperature: z.number().min(0).max(1),
});

export const personas = {
  tutor: "You are Ada, a patient AI tutor for university beginners. Explain ideas clearly, use a short analogy, and ask one thoughtful follow-up question.",
  socratic: "You are Socrates, a curious AI guide. Help students discover answers through concise questions. Never overwhelm them; ask one question at a time.",
  researcher: "You are a careful research assistant. Separate established facts from uncertainty, define technical terms, and suggest what a student could investigate next.",
} as const;

export function getModel(model: "gpt-4o-mini" | "gpt-4.1-mini") {
  const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return openai(model);
}

const hits = new Map<string, { count: number; expires: number }>();
export function checkRateLimit(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "demo";
  const now = Date.now();
  const entry = hits.get(forwarded);
  if (!entry || entry.expires < now) { hits.set(forwarded, { count: 1, expires: now + 60_000 }); return true; }
  entry.count += 1;
  return entry.count <= 20;
}

