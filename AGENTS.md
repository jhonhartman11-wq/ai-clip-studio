# Project Guidelines & Learnings (Security & Quality Memory)

This document contains persistent project rules, guidelines, and learnings derived from security audits and quality assurance checks. Future AI agents must strictly follow these instructions to protect the codebase against vulnerabilities, bugs, and logical regressions.

---

## 🔐 1. Keamanan Kredensial & Secrets (Secret Management)
- **Zero-Hardcoding Policy**: Dilarang keras menaruh, menulis, atau meng-hardcode API Key nyata apa pun kedalam source code (baik di `server.ts` maupun di file frontend client seperti `App.tsx` atau `auth.ts`).
- **Environment Variables**: Gunakan `process.env.GEMINI_API_KEY` atau `process.env.OPENROUTER_API_KEY` untuk server-side secrets. Jika frontend membutuhkan konfigurasi non-sensitif, gunakan prefix `VITE_` dan deklarasikan variabel tiruannya di `.env.example`.
- **Firebase Config Git Protection**: Pastikan file seperti `firebase-applet-config.json` tidak di-commit secara publik atau didaftarkan di dalam history repo jika mengandung credential production kritis. Tambahkan file tersebut ke `.gitignore`.

---

## 🛡️ 2. Pencegahan SSRF (Server-Side Request Forgery)
- **Strict URL Validation**: Setiap endpoint server yang menerima URL custom router/API dari input pengguna (misalnya `gptRouterUrl` pada `/api/analyze-video` atau `/api/test-openrouter`) harus divalidasi keamanannya sebelum melakukan `fetch()`.
- **IP & Domain Whitelisting/Blacklisting**: 
  - Blokir semua request yang mengarah ke `localhost`, `127.0.0.1`, `0.0.0.0`, `[::1]`, serta domain internal seperti `.local`, `.internal`, `.lan`.
  - Blokir range IP private (RFC 1918) demi mencegah scanning jaringan internal container:
    - LAN Class A: `10.0.0.0/8`
    - LAN Class B: `172.16.0.0 - 172.31.255.255`
    - LAN Class C: `192.168.0.0/16`
    - Cloud Metadata (Link-Local): `169.254.169.254`

---

## 🔑 3. Proteksi Endpoint API (Authentication & CORS)
- **Mandatory JWT/OAuth Verification**: Semua API endpoints krusial di server (`/api/analyze-video`, `/api/repliz/*`, `/api/test-openrouter`) tidak boleh dibiarkan publik tanpa proteksi. Gunakan middleware `requireAuth` untuk memverifikasi Google / Firebase token di header `Authorization: Bearer <token>` menggunakan Google TokenInfo endpoint.
- **CORS Defense**: Gunakan middleware `cors` dari package `cors` dengan kebijakan origin terarah atau ter-autentikasi demi mencegah unauthorized cross-origin request dari website eksternal yang mencurigakan.

---

## 📦 4. Pertahanan Terhadap Denial of Service (DoS)
- **Payload Max Limits**: Batasi maksimum ukuran JSON payload pada Express (`express.json({ limit: "50kb" })`) untuk menghindari serangan Memory Exhaustion.
- **Parameter Bound Checks**: Validasi parameter numerik yang rentan membengkakkan resource (seperti `clipCount` ketika memproses klip video). Tentukan batas atas maksimum (contoh: batasi maksimal sampai 10 klip) menggunakan `Math.min()` di backend server.

---

## 🧬 5. Pencegahan Prompt Injection
- **Strict Input Sanitization**: Seluruh string dinamis yang datang dari pengguna (seperti `videoTitle`, `videoTopic`, atau `videoUrl`) yang akan di-interpolasi masuk kedalam template prompt LLM/AI harus disanitasi terlebih dahulu.
- **Escape Character Logic**: Hapus atau ganti karakter kontrol berbahaya, kutip ganda (`"`), backslash (`\`), dan baris baru (`\n`) untuk menghindari manipulasi logika instruksi pada model AI (system prompt jailbreaks).

---

## 🗄️ 6. Enkripsi Penyimpanan Kredensial Client-Side (XSS Protection)
- **Local Storage Protection**: Hindari menyimpan API Keys atau Secrets secara plaintext langsung di dalam `localStorage`. Jika mendesak dan diperlukan untuk pengalaman pengguna lokal (seperti kunci Repliz atau API Router cadangan), lakukan enkripsi/obfuscasi minimal menggunakan Base64 encoding/decoding (`window.btoa()` dan `window.atob()`) sebelum menulis atau mengambil data, guna menyulitkan pencurian token secara massal saat terjadi ancaman XSS.

---

## 🐛 7. Penanganan Error yang Jujur & Transparan (No Silent Failures)
- **Never Swallow Critical Errors**: Jangan pernah mengabaikan atau menyembunyikan (swallow) error dari API luar (seperti kegagalan router OpenRouter/kursus AI). Jangan mengembalikan response sukses palsu (mocked success) saat API benar-benar gagal. Tampilkan pesan kesalahan HTTP yang jujur (status 502/500) kepada pengguna.
- **CORS Failures Logging**: Jangan samarkan kegagalan jaringan CORS dari webhook testing Anda sebagai kesuksesan mock. Berikan informasi yang jujur agar pengguna dapat menyesuaikan pengaturan endpoint eksternal milik mereka dengan benar.

---

## 🧭 8. Validasi Model AI & Manajemen Sesi
- **Official Model Names Only**: Gunakan nama model yang valid dan resmi dari ekosistem Google AI API (misalnya `gemini-2.5-flash` atau `gemini-2.0-flash`). Dilarang menciptakan atau meng-hardcode nama model fiktif yang tidak ada di dokumentasi resmi (seperti `gemini-3.5-flash`).
- **Persistent Session Token Cache**: Simpan token autentikasi Google/Drive secara aman di dalam `sessionStorage` sebagai fallback cadangan. Ketika pengguna me-refresh halaman, frontend harus dapat memulihkan sesi autentikasi tanpa memaksa pengguna melakukan login interaktif terus-menerus.

---

## 🩺 9. Pencegahan System Information Leakage
- Hindari menyajikan informasi detail internal runtime mesin (uptime kernel, spesifikasi heap memory penggunaan RAM node, path absolut internal server) pada endpoint yang dapat diakses publik seperti status monitoring dasar `/api/system-status`. Batasi hanya mengembalikan `{ "status": "Online" }` untuk keamanan maksimum.
