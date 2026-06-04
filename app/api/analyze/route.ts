import { NextRequest, NextResponse } from "next/server";
import { createLocalPromptAnalysis } from "@/lib/local-analysis";
import { createOpenAIJsonResponse } from "@/lib/openai";

type PromptScore = {
  name: string;
  score: number;
  note: string;
};

type PromptAnalysis = {
  overallScore: number;
  summary: string;
  scores: PromptScore[];
  weaknesses: string[];
  suggestions: string[];
  improvedPrompt: string;
  pattern: {
    name: string;
    explanation: string;
    structure: string[];
  };
};

function extractJson(text: string) {
  const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonText = fencedMatch?.[1] ?? text;
  const start = jsonText.indexOf("{");
  const end = jsonText.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("Model did not return JSON");
  }

  return JSON.parse(jsonText.slice(start, end + 1)) as PromptAnalysis;
}

function clampScore(score: unknown) {
  const parsed = Number(score);

  if (Number.isNaN(parsed)) {
    return 0;
  }

  return Math.min(10, Math.max(0, parsed));
}

function normalizeAnalysis(analysis: PromptAnalysis): PromptAnalysis {
  const scores = analysis.scores.map((item) => ({
    name: item.name,
    score: clampScore(item.score),
    note: item.note,
  }));

  const totalScore = scores.reduce((total, item) => total + item.score, 0);
  const overallScore =
    scores.length > 0 ? Math.round((totalScore / scores.length) * 10) / 10 : 0;

  return {
    ...analysis,
    overallScore,
    scores,
  };
}

const promptAnalysisSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "overallScore",
    "summary",
    "scores",
    "weaknesses",
    "suggestions",
    "improvedPrompt",
    "pattern",
  ],
  properties: {
    overallScore: {
      type: "number",
    },
    summary: {
      type: "string",
    },
    scores: {
      type: "array",
      minItems: 5,
      maxItems: 5,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "score", "note"],
        properties: {
          name: {
            type: "string",
            enum: [
              "Clarity",
              "Specificity",
              "Context",
              "Audience",
              "Goal Definition",
            ],
          },
          score: {
            type: "number",
          },
          note: {
            type: "string",
          },
        },
      },
    },
    weaknesses: {
      type: "array",
      items: {
        type: "string",
      },
    },
    suggestions: {
      type: "array",
      items: {
        type: "string",
      },
    },
    improvedPrompt: {
      type: "string",
    },
    pattern: {
      type: "object",
      additionalProperties: false,
      required: ["name", "explanation", "structure"],
      properties: {
        name: {
          type: "string",
        },
        explanation: {
          type: "string",
        },
        structure: {
          type: "array",
          items: {
            type: "string",
          },
        },
      },
    },
  },
};

function getClientError(error: unknown) {
  const message = error instanceof Error ? error.message : "";

  if (message.includes("OPENAI_API_KEY")) {
    return {
      message: "OPENAI_API_KEY belum dikonfigurasi di .env.local.",
      status: 500,
    };
  }

  if (
    message.includes("429") ||
    message.includes("rate limit") ||
    message.includes("quota")
  ) {
    return {
      message:
        "Kuota OpenAI sedang habis atau terkena rate limit. Coba lagi nanti atau gunakan API key lain.",
      status: 429,
    };
  }

  if (
    message.includes("401") ||
    message.includes("Incorrect API key") ||
    message.includes("invalid_api_key")
  ) {
    return {
      message:
        "API key OpenAI tidak valid. Buat API key baru, simpan di .env.local, lalu restart dev server.",
      status: 401,
    };
  }

  if (message.includes("JSON")) {
    return {
      message:
        "AI belum mengembalikan format analisis yang valid. Coba ulangi analisis.",
      status: 502,
    };
  }

  return {
    message: "Gagal menganalisis prompt.",
    status: 500,
  };
}

function isQuotaError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : "";

  return (
    message.includes("429") ||
    message.includes("quota") ||
    message.includes("rate limit") ||
    message.includes("too many requests")
  );
}

export async function POST(req: NextRequest) {
  try {
    const { prompt } = (await req.json()) as { prompt?: string };
    const trimmedPrompt = prompt?.trim();

    if (!trimmedPrompt) {
      return NextResponse.json(
        {
          success: false,
          message: "Prompt wajib diisi.",
        },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        {
          success: false,
          message: "OPENAI_API_KEY belum dikonfigurasi.",
        },
        { status: 500 }
      );
    }

    const analyzerPrompt = `
Anda adalah Prompt Engineering Expert untuk produk AI Prompt Studio.

Analisis prompt pengguna berikut dalam Bahasa Indonesia. Fokus pada:
1. Clarity
2. Specificity
3. Context
4. Audience
5. Goal Definition

Kembalikan hasil sesuai JSON schema yang diminta.
Gunakan skor 0-10 untuk setiap kategori.

Prompt:
${trimmedPrompt}
`;

    try {
      const response = await createOpenAIJsonResponse({
        input: analyzerPrompt,
        schema: promptAnalysisSchema,
      });
      const analysis = normalizeAnalysis(extractJson(response));

      return NextResponse.json({
        success: true,
        source: "openai",
        analysis,
      });
    } catch (error) {
      if (!isQuotaError(error)) {
        throw error;
      }

      console.warn(error);

      return NextResponse.json({
        success: true,
        source: "local",
        message:
          "OpenAI sedang terkena limit, jadi hasil dibuat dengan analisis lokal sementara.",
        analysis: createLocalPromptAnalysis(trimmedPrompt),
      });
    }
  } catch (error) {
    console.error(error);
    const clientError = getClientError(error);

    return NextResponse.json(
      {
        success: false,
        message: clientError.message,
      },
      { status: clientError.status }
    );
  }
}
