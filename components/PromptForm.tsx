"use client";

import { useState } from "react";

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

type AnalyzeResponse = {
  success: boolean;
  message?: string;
  source?: "openai" | "local";
  analysis?: PromptAnalysis;
};

const examples = [
  "Buatkan caption Instagram untuk produk kopi susu baru.",
  "Tulis email follow-up ke calon klien setelah meeting demo SaaS.",
  "Bantu saya membuat outline artikel SEO tentang belajar prompt engineering.",
];

export default function PromptForm() {
  const [prompt, setPrompt] = useState("");
  const [analysis, setAnalysis] = useState<PromptAnalysis | null>(null);
  const [source, setSource] = useState<"openai" | "local" | null>(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async () => {
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError("");
    setNotice("");
    setCopied(false);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      const data = (await res.json()) as AnalyzeResponse;

      if (!res.ok || !data.success) {
        throw new Error(data.message ?? "Gagal menganalisis prompt.");
      }

      if (!data.analysis) {
        throw new Error("Hasil analisis tidak tersedia.");
      }

      setAnalysis(data.analysis);
      setSource(data.source ?? "openai");
      setNotice(data.message ?? "");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menganalisis prompt."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!analysis?.improvedPrompt) return;

    await navigator.clipboard.writeText(analysis.improvedPrompt);
    setCopied(true);
  };

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-teal-700">Prompt Writer</p>
            <h2 className="mt-1 text-2xl font-semibold text-zinc-950">
              Tulis prompt awal
            </h2>
          </div>
          <div className="rounded-md bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-700">
            {prompt.trim().split(/\s+/).filter(Boolean).length} kata
          </div>
        </div>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Contoh: Buatkan strategi konten LinkedIn untuk startup HR selama 30 hari..."
          className="min-h-64 w-full resize-y rounded-md border border-zinc-300 bg-zinc-50 p-4 text-base leading-7 text-zinc-950 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-100"
        />

        <div className="mt-4 flex flex-wrap gap-2">
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setPrompt(example)}
              className="rounded-md border border-zinc-200 px-3 py-2 text-left text-sm text-zinc-700 transition hover:border-teal-500 hover:text-teal-800"
            >
              {example}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={!prompt.trim() || loading}
          className="mt-5 w-full rounded-md bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
        >
          {loading ? "Menganalisis..." : "Analisis dan tingkatkan prompt"}
        </button>

        {error && (
          <p className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        {notice && (
          <p className="mt-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            {notice}
          </p>
        )}
      </div>

      <div className="space-y-4">
        {!analysis && (
          <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50 p-6">
            <p className="text-sm font-medium text-zinc-500">Hasil analisis</p>
            <h2 className="mt-2 text-2xl font-semibold text-zinc-950">
              Skor, saran, dan prompt baru akan muncul di sini.
            </h2>
            <p className="mt-3 text-sm leading-6 text-zinc-600">
              Tool ini menilai kualitas prompt dari kejelasan, spesifisitas,
              konteks, audiens, dan tujuan akhir.
            </p>
          </div>
        )}

        {analysis && (
          <>
            <div className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-teal-700">
                    {source === "local"
                      ? "Prompt Quality Score Lokal"
                      : "Prompt Quality Score"}
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold text-zinc-950">
                    {analysis.overallScore}/10
                  </h2>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-100 sm:max-w-56">
                  <div
                    className="h-full rounded-full bg-teal-600"
                    style={{ width: `${analysis.overallScore * 10}%` }}
                  />
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-zinc-600">
                {analysis.summary}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {analysis.scores.map((score) => (
                <div
                  key={score.name}
                  className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-zinc-950">{score.name}</p>
                    <span className="rounded-md bg-amber-100 px-2 py-1 text-sm font-semibold text-amber-900">
                      {score.score}/10
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                    {score.note}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <InsightList
                title="Kelemahan"
                items={analysis.weaknesses}
                tone="rose"
              />
              <InsightList
                title="Saran Perbaikan"
                items={analysis.suggestions}
                tone="teal"
              />
            </div>

            <div className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-teal-700">
                    Improved Prompt
                  </p>
                  <h3 className="mt-1 text-xl font-semibold text-zinc-950">
                    Versi siap pakai
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:border-teal-600 hover:text-teal-800"
                >
                  {copied ? "Tersalin" : "Salin prompt"}
                </button>
              </div>
              <pre className="whitespace-pre-wrap rounded-md bg-zinc-950 p-4 font-sans text-sm leading-7 text-zinc-50">
                {analysis.improvedPrompt}
              </pre>
            </div>

            <div className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-teal-700">
                Pola Prompt
              </p>
              <h3 className="mt-1 text-xl font-semibold text-zinc-950">
                {analysis.pattern.name}
              </h3>
              <p className="mt-3 text-sm leading-6 text-zinc-600">
                {analysis.pattern.explanation}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {analysis.pattern.structure.map((item) => (
                  <span
                    key={item}
                    className="rounded-md bg-sky-100 px-3 py-2 text-sm font-medium text-sky-900"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function InsightList({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "rose" | "teal";
}) {
  const titleColor = tone === "rose" ? "text-rose-700" : "text-teal-700";
  const markerColor = tone === "rose" ? "bg-rose-500" : "bg-teal-600";

  return (
    <div className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm">
      <h3 className={`text-lg font-semibold ${titleColor}`}>{title}</h3>
      <ul className="mt-3 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-sm leading-6 text-zinc-700">
            <span
              className={`mt-2 h-2 w-2 shrink-0 rounded-full ${markerColor}`}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
