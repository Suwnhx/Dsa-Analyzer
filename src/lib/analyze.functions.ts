import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type Approach = {
  name: string;
  confidence: number;
  time_complexity: string;
  space_complexity: string;
  why_it_fits: string;
  key_steps: string[];
  code: string;
  language: string;
};

export type Analysis = {
  problem_title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  difficulty_reason: string;
  concepts: string[];
  approaches: Approach[];
  prerequisites: { title: string; reason: string }[];
};

const InputSchema = z.object({ problem: z.string().min(20).max(8000) });

const SYSTEM = `You are an elite competitive programming coach. Given a coding problem, produce a precise structured analysis. Be honest about confidence (0-100). The "approaches" array must contain the TOP 3 likely solution approaches ordered by confidence descending. Use canonical algorithm names (e.g., "Sliding Window", "Monotonic Stack", "Dijkstra"). For each approach include a clean, idiomatic, runnable code solution (default to Python 3 unless the problem implies another language) with brief inline comments. Keep prose tight and expert.`;

export const analyzeProblem = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data }): Promise<Analysis> => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("LOVABLE_API_KEY not configured");

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: data.problem },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "emit_analysis",
              description: "Return the structured DSA problem analysis.",
              parameters: {
                type: "object",
                properties: {
                  problem_title: { type: "string" },
                  difficulty: { type: "string", enum: ["Easy", "Medium", "Hard"] },
                  difficulty_reason: { type: "string" },
                  concepts: { type: "array", items: { type: "string" } },
                  approaches: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string" },
                        confidence: { type: "number" },
                        time_complexity: { type: "string" },
                        space_complexity: { type: "string" },
                        why_it_fits: { type: "string" },
                        key_steps: { type: "array", items: { type: "string" } },
                        code: { type: "string" },
                        language: { type: "string" },
                      },
                      required: [
                        "name",
                        "confidence",
                        "time_complexity",
                        "space_complexity",
                        "why_it_fits",
                        "key_steps",
                        "code",
                        "language",
                      ],
                      additionalProperties: false,
                    },
                  },
                  prerequisites: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        title: { type: "string" },
                        reason: { type: "string" },
                      },
                      required: ["title", "reason"],
                      additionalProperties: false,
                    },
                  },
                },
                required: [
                  "problem_title",
                  "difficulty",
                  "difficulty_reason",
                  "concepts",
                  "approaches",
                  "prerequisites",
                ],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "emit_analysis" } },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      if (res.status === 429) throw new Error("Rate limit reached. Please wait a moment and try again.");
      if (res.status === 402) throw new Error("AI credits exhausted for this workspace.");
      throw new Error(`AI gateway error (${res.status}): ${text.slice(0, 200)}`);
    }

    const json = await res.json();
    const call = json.choices?.[0]?.message?.tool_calls?.[0];
    if (!call) throw new Error("No structured output returned");
    const parsed = JSON.parse(call.function.arguments) as Analysis;
    return parsed;
  });
