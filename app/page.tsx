import PromptForm from "@/components/PromptForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-100 px-4 py-6 text-zinc-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 grid gap-4 border-b border-zinc-200 pb-6 lg:grid-cols-[minmax(0,0.75fr)_minmax(280px,0.25fr)] lg:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
              AI Prompt Studio
            </p>
            <h1 className="mt-3 max-w-4xl text-4xl font-semibold text-zinc-950 sm:text-5xl">
              Tempat kerja untuk menulis dan memperbaiki prompt.
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-600">
              Masukkan prompt mentah, lalu dapatkan skor kualitas, catatan
              masalah, saran praktis, versi prompt yang lebih kuat, dan pola
              prompt yang sedang digunakan.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="font-semibold text-zinc-950">5 dimensi</p>
              <p className="mt-1 text-zinc-600">Analisis prompt</p>
            </div>
            <div className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="font-semibold text-zinc-950">1 versi</p>
              <p className="mt-1 text-zinc-600">Prompt siap pakai</p>
            </div>
          </div>
        </header>

        <PromptForm />
      </div>
    </main>
  );
}
