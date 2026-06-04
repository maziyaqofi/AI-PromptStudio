type OpenAIResponse = {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      text?: string;
      type?: string;
    }>;
  }>;
  error?: {
    message?: string;
    type?: string;
    code?: string;
  };
};

export async function createOpenAIJsonResponse({
  input,
  schema,
}: {
  input: string;
  schema: Record<string, unknown>;
}) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      input,
      text: {
        format: {
          type: "json_schema",
          name: "prompt_analysis",
          strict: true,
          schema,
        },
      },
    }),
  });

  const data = (await res.json()) as OpenAIResponse;

  if (!res.ok) {
    throw new Error(
      data.error?.message ?? `OpenAI request failed with status ${res.status}`
    );
  }

  const outputText =
    data.output_text ??
    data.output
      ?.flatMap((item) => item.content ?? [])
      .find((content) => content.type === "output_text" || content.text)?.text;

  if (!outputText) {
    throw new Error("OpenAI response did not include output text");
  }

  return outputText;
}
