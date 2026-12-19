import { streamText, createUIMessageStream, createUIMessageStreamResponse, convertToModelMessages } from "ai";
import { checkRateLimit, personas, requestSchema, getModel } from "@/lib/ai";

export const maxDuration = 30;

export async function POST(request: Request) {
  if (!checkRateLimit(request)) return Response.json({ error: "Too many requests. Please wait a minute." }, { status: 429 });
  const raw = await request.json().catch(() => null);
  const incoming = raw && typeof raw === "object" ? { ...raw, messages: Array.isArray(raw.messages) ? raw.messages.map((m: any) => ({ role: m.role, content: Array.isArray(m.parts) ? m.parts.filter((p: any) => p.type === "text").map((p: any) => p.text).join("") : m.content })) : raw.messages } : raw;
  const parsed = requestSchema.safeParse(incoming);
  if (!parsed.success) return Response.json({ error: "Invalid request. Check your message and settings." }, { status: 400 });
  const { messages, persona, systemPrompt, model, temperature } = parsed.data;
  const system = systemPrompt?.trim() || personas[persona];
  if (!process.env.OPENAI_API_KEY) {
    const prompt = messages.at(-1)?.content ?? "";
    const answer = `Here’s a useful way to think about it: ${prompt.toLowerCase().includes("machine learning") || prompt.toLowerCase().includes("ai") ? "AI systems learn patterns from examples, then use those patterns to make predictions or generate responses. They do not understand the world the way people do." : "Start by breaking the idea into smaller pieces, then look for the pattern connecting them. In AI, a model uses examples to find patterns and make a prediction."}\n\nFor example, a language model is like an extraordinarily well-read autocomplete: it predicts what comes next from patterns in its training. That can be useful, but a fluent answer is not the same as a verified fact.\n\nWhat part would you like to explore next?`;
    const stream = createUIMessageStream({ execute: ({ writer }) => { const id = crypto.randomUUID(); writer.write({ type: "text-start", id }); for (const word of answer.split(/(\s+)/)) writer.write({ type: "text-delta", id, delta: word }); writer.write({ type: "text-end", id }); } });
    return createUIMessageStreamResponse({ stream, headers: { "x-demo-fallback": "true" } });
  }
  const result = streamText({ model: getModel(model), system, messages: await convertToModelMessages(raw.messages), temperature, abortSignal: request.signal, maxOutputTokens: 700 });
  return result.toUIMessageStreamResponse({ headers: { "x-demo-fallback": "false" } });
}

