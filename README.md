# nikahkuy — Cloudflare Workers + D1 SQLite (via GitHub)

## Cara Deploy dari GitHub ke Cloudflare (tanpa PowerShell)

1. Buat repositori baru di GitHub (public atau private), lalu unggah seluruh isi folder ini (`wrangler.jsonc`, folder `src/`, dan folder `public/`).
2. Di Cloudflare Dashboard → **Storage & Databases → D1 SQL Database → Create**, buat database baru (mis. `nikahkuy-db`).
3. Di Cloudflare Dashboard → **Workers & Pages → Create → Import a repository**, pilih repositori GitHub ini:
   - **Build command**: kosongkan
   - **Deploy command**: `npx wrangler deploy` (bawaan)
   - Klik **Save and Deploy**.
4. Setelah deploy selesai, buka proyek Worker tersebut → **Settings → Bindings → Add → D1 database**:
   - **Variable name**: `DB`
   - **D1 database**: pilih `nikahkuy-db`
   - Klik **Save** (Cloudflare otomatis memperbarui Worker).
5. Buka URL `*.workers.dev` Anda — seluruh tabel SQLite dibuat otomatis dan akun pertama yang mendaftar langsung menjadi **Admin**.
