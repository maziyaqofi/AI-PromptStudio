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

const goalWords = ["buat", "tulis", "analisis", "jelaskan", "rangkum", "ubah"];
const audienceWords = ["untuk", "audiens", "pembaca", "user", "pelanggan", "tim"];
const formatWords = ["format", "tabel", "bullet", "json", "email", "caption"];
const contextWords = ["konteks", "produk", "brand", "target", "tujuan", "contoh"];

function hasAny(text: string, words: string[]) {
  return words.some((word) => text.includes(word));
}

function scoreNote(score: number, good: string, weak: string) {
  return score >= 7 ? good : weak;
}

export function createLocalPromptAnalysis(prompt: string): PromptAnalysis {
  const lowerPrompt = prompt.toLowerCase();
  const wordCount = prompt.trim().split(/\s+/).filter(Boolean).length;
  const hasGoal = hasAny(lowerPrompt, goalWords);
  const hasAudience = hasAny(lowerPrompt, audienceWords);
  const hasFormat = hasAny(lowerPrompt, formatWords);
  const hasContext = hasAny(lowerPrompt, contextWords) || wordCount >= 25;
  const hasConstraints =
    lowerPrompt.includes("maksimal") ||
    lowerPrompt.includes("minimal") ||
    lowerPrompt.includes("gaya") ||
    lowerPrompt.includes("tone");

  const clarity = Math.min(10, Math.max(3, hasGoal ? 7 : 5) + (wordCount > 8 ? 1 : 0));
  const specificity =
    Math.min(10, 4 + (hasFormat ? 2 : 0) + (hasConstraints ? 2 : 0) + (wordCount > 20 ? 1 : 0));
  const context = Math.min(10, 4 + (hasContext ? 3 : 0) + (wordCount > 35 ? 1 : 0));
  const audience = Math.min(10, hasAudience ? 8 : 4);
  const goalDefinition = Math.min(10, 4 + (hasGoal ? 3 : 0) + (hasFormat ? 1 : 0));

  const scores = [
    {
      name: "Clarity",
      score: clarity,
      note: scoreNote(
        clarity,
        "Instruksi utama sudah cukup mudah dipahami.",
        "Instruksi utama masih perlu dibuat lebih eksplisit."
      ),
    },
    {
      name: "Specificity",
      score: specificity,
      note: scoreNote(
        specificity,
        "Prompt sudah mulai menyebut format atau batasan output.",
        "Prompt perlu detail format, batasan, gaya, atau kriteria hasil."
      ),
    },
    {
      name: "Context",
      score: context,
      note: scoreNote(
        context,
        "Konteks sudah membantu AI memahami situasi tugas.",
        "Konteks tugas masih tipis sehingga output bisa terlalu umum."
      ),
    },
    {
      name: "Audience",
      score: audience,
      note: scoreNote(
        audience,
        "Audiens atau sasaran sudah terlihat.",
        "Audiens belum jelas, padahal ini memengaruhi gaya dan kedalaman jawaban."
      ),
    },
    {
      name: "Goal Definition",
      score: goalDefinition,
      note: scoreNote(
        goalDefinition,
        "Tujuan akhir prompt sudah cukup terbaca.",
        "Tujuan akhir perlu dibuat lebih konkret dan terukur."
      ),
    },
  ];

  const weaknesses = [
    !hasAudience && "Audiens target belum disebutkan dengan jelas.",
    !hasFormat && "Format output belum ditentukan.",
    !hasContext && "Konteks, latar belakang, atau contoh belum cukup.",
    !hasConstraints && "Batasan gaya, panjang, atau kriteria sukses belum ada.",
  ].filter(Boolean) as string[];

  const suggestions = [
    "Tambahkan peran AI, misalnya: Anda adalah copywriter, analis, atau konsultan.",
    "Jelaskan konteks tugas dan siapa target audiensnya.",
    "Tentukan format output yang diinginkan, seperti tabel, bullet list, email, atau draft siap pakai.",
    "Tambahkan batasan gaya, panjang, nada bahasa, dan kriteria hasil yang dianggap bagus.",
  ];

  const improvedPrompt = `Anda adalah asisten ahli yang membantu menghasilkan output berkualitas.

Tugas:
${prompt}

Konteks:
Jelaskan asumsi yang diperlukan sebelum menjawab bila informasi belum lengkap.

Target audiens:
Sesuaikan jawaban untuk pengguna yang membutuhkan hasil praktis dan mudah diterapkan.

Format output:
- Ringkasan singkat
- Jawaban utama yang terstruktur
- Saran perbaikan atau langkah berikutnya

Batasan:
Gunakan Bahasa Indonesia yang jelas, spesifik, dan tidak bertele-tele.`;

  return {
    overallScore:
      Math.round(
        (scores.reduce((total, item) => total + item.score, 0) / scores.length) *
          10
      ) / 10,
    summary:
      "Analisis ini dibuat secara lokal karena API OpenAI sedang terkena limit. Hasilnya memakai heuristik dasar, bukan penilaian model AI.",
    scores,
    weaknesses:
      weaknesses.length > 0
        ? weaknesses
        : ["Prompt sudah cukup baik, tetapi masih bisa dibuat lebih kaya dengan contoh dan batasan."],
    suggestions,
    improvedPrompt,
    pattern: {
      name: "Role, Task, Context, Format, Constraints",
      explanation:
        "Pola ini memberi AI peran, tugas utama, konteks, format jawaban, dan batasan agar output lebih terarah.",
      structure: ["Role", "Task", "Context", "Audience", "Format", "Constraints"],
    },
  };
}
