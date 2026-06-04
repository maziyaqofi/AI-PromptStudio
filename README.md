# AI Prompt Studio

AI Prompt Studio adalah platform web untuk membantu pengguna menulis, menganalisis, memperbaiki, dan memahami struktur prompt AI. Aplikasi ini cocok digunakan sebagai alat belajar prompt engineering, pendamping penulisan prompt kerja, atau fondasi produk prompt optimization berbasis AI.

## Fitur Utama

- Menulis prompt langsung dari antarmuka web.
- Menganalisis kualitas prompt berdasarkan 5 dimensi:
  - Clarity
  - Specificity
  - Context
  - Audience
  - Goal Definition
- Menampilkan skor kualitas prompt.
- Memberikan kelemahan utama dari prompt.
- Memberikan saran perbaikan yang praktis.
- Menghasilkan versi prompt yang lebih baik dan siap disalin.
- Menjelaskan pola prompt yang digunakan.
- Fallback analisis lokal saat OpenAI API terkena limit atau kuota habis.

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- OpenAI Responses API

## Struktur Project

```text
app/
  api/analyze/route.ts     API route untuk analisis prompt
  globals.css              Styling global Tailwind
  layout.tsx               Root layout dan metadata
  page.tsx                 Halaman utama aplikasi

components/
  PromptForm.tsx           Form input prompt dan tampilan hasil analisis

lib/
  openai.ts                Helper untuk request ke OpenAI Responses API
  local-analysis.ts        Fallback analisis lokal saat OpenAI limit
```

## Cara Kerja

1. Pengguna memasukkan prompt di halaman utama.
2. Frontend mengirim request ke `POST /api/analyze`.
3. API route membuat instruksi analisis prompt dan mengirimkannya ke OpenAI Responses API.
4. OpenAI mengembalikan hasil dalam format JSON terstruktur.
5. Frontend menampilkan skor, saran, prompt hasil perbaikan, dan pola prompt.
6. Jika OpenAI mengembalikan error limit atau kuota, aplikasi menggunakan fallback lokal agar user tetap mendapat hasil sementara.

## Persyaratan

- Node.js 20 atau lebih baru
- npm
- OpenAI API key

## Setup Environment

Buat atau ubah file `.env.local`:

```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4.1-mini
```

Catatan:

- Jangan commit `.env.local` ke repository.
- Jika mengganti API key, restart dev server agar Next.js membaca environment baru.
- Jika mendapat error `429 Too Many Requests`, berarti akun atau project OpenAI sedang terkena limit, kuota habis, atau billing belum aktif.

## Instalasi

```bash
npm install
```

## Menjalankan Development Server

```bash
npm run dev
```

Buka aplikasi di browser:

```text
http://localhost:3000
```

Jika port `3000` sedang digunakan, Next.js akan otomatis memilih port lain, misalnya `3001`.

## Build Production

```bash
npm run build
```

Untuk menjalankan hasil build:

```bash
npm run start
```

## Linting

```bash
npm run lint
```

## API Endpoint

### `POST /api/analyze`

Menganalisis prompt dan mengembalikan hasil dalam format JSON.

Request body:

```json
{
  "prompt": "Buatkan caption Instagram untuk produk kopi susu baru."
}
```

Response sukses:

```json
{
  "success": true,
  "source": "openai",
  "analysis": {
    "overallScore": 7.8,
    "summary": "Prompt cukup jelas, tetapi masih bisa dibuat lebih spesifik.",
    "scores": [],
    "weaknesses": [],
    "suggestions": [],
    "improvedPrompt": "...",
    "pattern": {
      "name": "Role, Task, Context, Format, Constraints",
      "explanation": "...",
      "structure": []
    }
  }
}
```

Jika OpenAI terkena limit, response tetap sukses dengan sumber lokal:

```json
{
  "success": true,
  "source": "local",
  "message": "OpenAI sedang terkena limit, jadi hasil dibuat dengan analisis lokal sementara.",
  "analysis": {}
}
```

## Troubleshooting

### `OPENAI_API_KEY belum dikonfigurasi`

Pastikan `.env.local` berisi:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

Setelah itu restart server.

### `429 Too Many Requests`

Request sudah sampai ke OpenAI, tetapi akun atau project terkena limit. Periksa:

- Billing OpenAI Platform
- Project budget
- Usage limit
- Kuota model yang digunakan
- API key berasal dari project yang benar

Selama limit masih terjadi, aplikasi akan memakai fallback analisis lokal.

### Hasil tidak berubah setelah mengganti `.env.local`

Restart dev server:

```bash
npm run dev
```

## Catatan Pengembangan

- Integrasi OpenAI berada di `lib/openai.ts`.
- Fallback tanpa API berada di `lib/local-analysis.ts`.
- UI utama berada di `components/PromptForm.tsx`.
- Schema output dikontrol di `app/api/analyze/route.ts` agar frontend menerima struktur data yang konsisten.

## Lisensi

Project ini masih bersifat private/internal. Sesuaikan lisensi sebelum digunakan untuk distribusi publik.
