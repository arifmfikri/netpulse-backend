# NetPulse Backend

REST API untuk monitoring perangkat IoT, pengelolaan data telemetry, dan penanganan incident secara otomatis menggunakan Node.js, Express.js, dan PostgreSQL.

## Deskripsi Proyek

NetPulse merupakan sistem backend yang dirancang untuk membantu pemantauan kondisi perangkat IoT dan infrastruktur. Sistem menerima data pengukuran dari perangkat, menyimpan riwayat telemetry, mengevaluasi data berdasarkan aturan monitoring, serta mencatat gangguan (incident) ketika kondisi perangkat tidak sesuai dengan batas yang ditentukan.

Sebagai contoh, sensor suhu di ruang server dapat mengirimkan data secara berkala. Jika suhu melebihi threshold yang telah ditetapkan, NetPulse akan membuat incident secara otomatis. Operator dapat memeriksa kondisi perangkat, melakukan acknowledge terhadap incident, dan menyelesaikannya setelah kondisi kembali normal.

Proyek ini menggunakan pendekatan modular monolith dengan arsitektur REST API. Autentikasi pengguna dan perangkat dipisahkan untuk membatasi akses terhadap data dan fungsi sistem.

## Fitur Utama

- Registrasi dan login pengguna menggunakan JWT (JSON Web Token).
- Pengelolaan perangkat IoT, meliputi penambahan, pembacaan, perubahan metadata, dan pengarsipan perangkat.
- Autentikasi perangkat menggunakan device token yang terpisah dari token pengguna, termasuk rotasi credential.
- Penerimaan, validasi, dan penyimpanan data telemetry secara berkala.
- Konfigurasi aturan monitoring berdasarkan threshold setiap perangkat dan jenis metric.
- Pembuatan incident otomatis ketika nilai telemetry melampaui threshold.
- Heartbeat monitoring untuk mendeteksi perangkat yang tidak lagi mengirimkan data.
- Pengelolaan incident melalui status open, acknowledged, dan resolved.
- Riwayat perubahan incident, pencegahan incident duplikat, dan penanganan pengiriman telemetry berulang.
- Pagination dan filtering untuk perangkat, telemetry, dan incident.
- Dokumentasi API menggunakan Swagger UI, health check, simulator perangkat, dan pengujian otomatis.

## Struktur Folder

```text
netpulse-backend/
├── .github/
│   └── workflows/
│       └── ci.yml                   # Konfigurasi pengujian otomatis GitHub Actions
├── database/
│   └── migrations/
│       └── 001_initial.sql          # Skema, relasi, dan constraint PostgreSQL
├── docs/
│   ├── SECURITY.md                  # Kontrol keamanan dan batasan deployment
│   └── TEST_REPORT.md               # Hasil pengujian dan verifikasi lokal
├── scripts/
│   ├── deviceSimulator.js           # Simulasi pengiriman telemetry perangkat
│   ├── local-db.sh                  # Pengelolaan database lokal terisolasi
│   ├── migrate.js                   # Eksekusi migration database
│   └── ollama-review.js             # Review source code dengan LLM lokal (opsional)
├── src/
│   ├── config/                      # Konfigurasi environment dan koneksi database
│   ├── controllers/                 # Penanganan request dan response API
│   ├── docs/                        # Spesifikasi OpenAPI
│   ├── middleware/                  # Autentikasi, rate limiting, dan error handling
│   ├── monitoring/                  # Definisi metric dan heartbeat monitoring
│   ├── routes/                      # Definisi endpoint REST API
│   ├── services/                    # Logika perangkat, telemetry, dan incident
│   ├── utils/                       # Fungsi pendukung dan response HTTP
│   ├── validators/                  # Validasi input request
│   ├── app.js                       # Konfigurasi aplikasi Express
│   └── server.js                    # Entry point aplikasi dan monitoring worker
├── tests/
│   ├── app.test.js
│   ├── auth.test.js
│   ├── devices.test.js
│   ├── incidents.test.js
│   ├── monitoring.test.js
│   ├── security.test.js
│   └── telemetry.test.js
├── .dockerignore
├── .env.example                     # Contoh konfigurasi environment
├── .gitignore
├── docker-compose.yml
├── Dockerfile
├── jest.setup.js
├── package-lock.json
├── package.json
└── README.md
```

## Requirements

Sebelum menjalankan proyek secara lokal, pastikan perangkat telah memiliki:

- Node.js versi 22 atau lebih baru dan npm.
- PostgreSQL 18 beserta command-line tools untuk menjalankan database lokal.
- Bash dan Python 3 untuk menggunakan script inisialisasi database lokal.
- Git untuk mengunduh repository.
- Docker dan Docker Compose (opsional, jika menggunakan container).

| Library | Kegunaan |
| --- | --- |
| Express.js | Framework untuk membangun REST API |
| pg | Koneksi dan eksekusi query PostgreSQL |
| bcrypt | Hashing password pengguna |
| jsonwebtoken | Pembuatan dan verifikasi JWT |
| dotenv | Pengelolaan konfigurasi environment |
| Helmet | Pengaturan HTTP security headers |
| CORS | Pengaturan akses lintas origin |
| Swagger UI Express | Dokumentasi dan pengujian endpoint API |
| Jest | Framework automated testing |
| Supertest | Pengujian HTTP endpoint |
| Nodemon | Menjalankan server dengan auto-reload saat development |

Daftar versi dependency dapat dilihat pada `package.json` dan `package-lock.json`.

## Cara Menjalankan Secara Lokal

### 1. Clone Repository

```bash
git clone https://github.com/arifmfikri/netpulse-backend.git
cd netpulse-backend
```

Jika sudah memiliki folder proyek, cukup masuk ke direktori tersebut tanpa melakukan clone ulang.

### 2. Install Dependensi

```bash
npm ci
```

Perintah ini menginstal dependency sesuai versi yang tercatat pada `package-lock.json`.

### 3. Siapkan Database PostgreSQL

Untuk Kali Linux atau distribusi Linux dengan PostgreSQL 18, jalankan:

```bash
bash scripts/local-db.sh
```

Script tersebut membuat instance PostgreSQL terpisah di `.netpulse-state/`, menggunakan alamat `127.0.0.1:55432`, serta menyiapkan:

- Database `netpulse` untuk aplikasi.
- Database `netpulse_test` khusus pengujian.
- File `.env` dengan password database dan JWT secret yang dibuat secara lokal jika file tersebut belum tersedia.

Script tidak mengubah database PostgreSQL sistem yang sudah ada. Apabila lokasi binary PostgreSQL berbeda, sesuaikan variabel `PG_BIN` sebelum menjalankan script.

### 4. Jalankan Migration Database

```bash
npm run migrate
```

Migration membuat tabel, constraint, dan index yang dibutuhkan oleh aplikasi. Untuk database dengan skema lama, siapkan backup dan migration yang telah ditinjau sebelum memindahkan data; migration awal tidak mengadopsi skema lama secara otomatis.

### 5. Jalankan Backend

```bash
npm start
```

Untuk mode development dengan auto-reload:

```bash
npm run dev
```

Aplikasi akan berjalan di http://127.0.0.1:3000.

| Halaman | URL |
| --- | --- |
| API root | http://127.0.0.1:3000/ |
| Swagger UI | http://127.0.0.1:3000/api-docs/ |
| OpenAPI JSON | http://127.0.0.1:3000/openapi.json |
| Liveness check | http://127.0.0.1:3000/health/live |
| Readiness check | http://127.0.0.1:3000/health/ready |

Untuk menghentikan server, tekan `Ctrl+C`. Database lokal dapat dihentikan dengan:

```bash
bash scripts/local-db.sh stop
```

### Menjalankan dengan Docker (Opsional)

Sebagai alternatif terhadap instalasi database lokal, proyek menyediakan Dockerfile dan konfigurasi Docker Compose.

Salin `.env.example` menjadi `.env` apabila belum tersedia, lalu isi `DB_PASSWORD` dan `JWT_SECRET` dengan nilai acak yang kuat. Jangan gunakan nilai placeholder untuk deployment.

```bash
docker compose config --quiet
docker compose up --build
```

Gunakan `docker compose down` untuk menghentikan container tanpa menghapus volume database. Jangan menjalankan server native dan container pada port 3000 secara bersamaan. Konfigurasi Compose telah divalidasi, tetapi proses build image dan deployment container belum diuji end-to-end.

## Arsitektur dan Alur Sistem

```text
User / Operator                  Perangkat IoT / Simulator
      |                                    |
      | JWT                                | Device token
      +--------------+---------------------+
                     |
                REST API
                     |
          Middleware dan Validator
                     |
           Controller dan Service
                     |
        Telemetry / Monitoring Rule
                     |
         Incident Management / Worker
                     |
                 PostgreSQL
```

- Perangkat mengirimkan telemetry atau heartbeat menggunakan device token.
- Backend memvalidasi credential, kepemilikan perangkat, jenis metric, satuan, dan nilai pengukuran.
- Telemetry disimpan dan dievaluasi terhadap aturan monitoring dalam satu transaksi database.
- Apabila threshold terlampaui, sistem membuat atau memperbarui incident aktif agar gangguan yang sama tidak menghasilkan incident duplikat.
- Monitoring worker mendeteksi perangkat yang sebelumnya online tetapi tidak lagi mengirim data dalam batas waktu yang ditentukan.
- Operator mengakses data dan mengelola incident menggunakan JWT miliknya.

## Database

Database PostgreSQL terdiri dari enam tabel utama.

| Tabel | Kegunaan |
| --- | --- |
| users | Informasi akun pengguna dan password hash |
| devices | Informasi perangkat, kepemilikan, status, credential hash, dan waktu terakhir terhubung |
| telemetry | Riwayat data pengukuran perangkat |
| monitoring_rules | Aturan threshold, comparator, dan severity per perangkat |
| incidents | Informasi gangguan dan status penanganannya |
| incident_events | Riwayat aktivitas dan perubahan status incident |

Skema lengkap tersedia pada `database/migrations/001_initial.sql`. Foreign key, unique constraint, dan index digunakan untuk menjaga integritas data serta meningkatkan efisiensi query.

### Jenis Metric

| Metric type | Unit | Kegunaan |
| --- | --- | --- |
| temperature | C | Suhu |
| humidity | % | Kelembapan |
| cpu_usage | % | Penggunaan prosesor |
| latency | ms | Latensi jaringan |
| packet_loss | % | Persentase paket jaringan yang hilang |

Telemetry mendukung `recorded_at` dalam format timestamp ISO 8601 dengan zona waktu dan `event_id` untuk menangani pengiriman ulang. Data yang terlambat tetap dapat disimpan, tetapi tidak menggantikan keputusan monitoring dari pengukuran yang lebih baru.

## REST API

| Method | Endpoint | Kegunaan |
| --- | --- | --- |
| POST | /api/auth/register | Registrasi pengguna |
| POST | /api/auth/login | Login pengguna |
| GET | /api/auth/me | Informasi akun aktif |
| GET | /api/devices | Daftar perangkat |
| POST | /api/devices | Mendaftarkan perangkat |
| GET | /api/devices/:id | Detail perangkat |
| PUT | /api/devices/:id | Memperbarui metadata perangkat |
| DELETE | /api/devices/:id | Mengarsipkan perangkat |
| POST | /api/devices/:id/rotate-token | Rotasi device token |
| GET | /api/devices/:id/rules | Daftar aturan monitoring |
| PUT | /api/devices/:id/rules/:metric_type | Membuat atau memperbarui threshold |
| POST | /api/telemetry | Mengirim telemetry |
| POST | /api/telemetry/heartbeat | Mengirim heartbeat |
| GET | /api/telemetry/devices/:id/telemetry | Riwayat telemetry perangkat |
| GET | /api/telemetry/devices/:id/latest | Nilai terbaru setiap metric |
| GET | /api/incidents | Daftar incident |
| GET | /api/incidents/:id | Detail incident |
| GET | /api/incidents/:id/history | Riwayat aktivitas incident |
| PATCH | /api/incidents/:id/acknowledge | Mengakui incident |
| PATCH | /api/incidents/:id/resolve | Menyelesaikan incident |

Endpoint pengelolaan perangkat, pembacaan telemetry, dan incident membutuhkan JWT pengguna. Endpoint pengiriman telemetry dan heartbeat menggunakan device token. Endpoint list mendukung pagination dengan parameter `page` dan `limit` (maksimal 100 data per halaman). Daftar filter dan format request lengkap dapat dilihat di Swagger UI.

## Contoh Penggunaan

Contoh berikut dapat dijalankan melalui Swagger UI setelah backend aktif.

### 1. Registrasi dan Login

Daftarkan akun melalui `POST /api/auth/register`:

```json
{
  "name": "Operator NetPulse",
  "email": "operator@example.com",
  "password": "ContohPassword!2026"
}
```

Password registrasi minimal 12 karakter dan maksimal 72 byte UTF-8. Gunakan password sendiri untuk penggunaan sebenarnya.

Login melalui `POST /api/auth/login`, lalu masukkan JWT dari response ke bagian Authorize (bearerAuth) pada Swagger UI.

### 2. Daftarkan Perangkat

Kirim request ke `POST /api/devices`:

```json
{
  "name": "Server Room Sensor",
  "device_type": "temperature_sensor",
  "location": "Server Room"
}
```

Catat ID dan device token dari response. Credential tersebut ditampilkan saat perangkat dibuat atau token dirotasi dan tidak boleh dibagikan.

### 3. Konfigurasikan Threshold

Gunakan `PUT /api/devices/{id}/rules/temperature` dengan JWT pengguna dan isi ID perangkat yang sesuai.

```json
{
  "comparator": "gt",
  "threshold": 35,
  "severity": "critical"
}
```

Aturan tersebut membuat incident apabila suhu lebih besar dari 35°C. Comparator yang tersedia adalah `gt` (lebih besar dari) dan `lt` (lebih kecil dari).

### 4. Kirim Telemetry

Set device token pada skema Authorize (deviceAuth), lalu kirim request ke `POST /api/telemetry`:

```json
{
  "metric_type": "temperature",
  "value": 42,
  "unit": "C",
  "event_id": "sample-1"
}
```

Jika suhu 42°C melampaui threshold, incident akan dibuat otomatis. Pengiriman ulang event yang identik tidak membuat telemetry ganda, sedangkan penggunaan event ID yang sama dengan payload berbeda menghasilkan HTTP 409.

### 5. Kelola Incident

Gunakan JWT pengguna untuk melihat daftar incident melalui `GET /api/incidents`. Status incident terdiri dari:

- `open`: gangguan terdeteksi.
- `acknowledged`: gangguan sudah diketahui operator.
- `resolved`: penanganan gangguan telah diselesaikan.

Telemetry normal menandai kondisi telah pulih. Operator dapat menyelesaikan incident melalui endpoint resolve; jika kondisi masih aktif, diperlukan catatan penyelesaian. Gangguan baru setelah incident diselesaikan dapat menghasilkan incident baru.

### Simulator Perangkat

Untuk mencoba alur pengiriman data secara otomatis tanpa perangkat IoT fisik, pastikan server sudah berjalan, masukkan device token secara aman di terminal, lalu jalankan:

```bash
read -rs DEVICE_TOKEN
export DEVICE_TOKEN
npm run simulate
unset DEVICE_TOKEN
```

Simulator mengirimkan beberapa data suhu normal, data yang melampaui threshold, dan data setelah kondisi kembali normal.

## Keamanan

Beberapa mekanisme keamanan yang diterapkan:

- Hashing password menggunakan bcrypt.
- JWT dengan validasi masa berlaku, algoritma, issuer, dan audience.
- Pemisahan credential pengguna dan perangkat, termasuk device token dalam bentuk hash di database.
- Pemeriksaan kepemilikan resource untuk mencegah akses data antar-pengguna.
- Parameterized SQL query, validasi input, pembatasan ukuran request, dan rate limiting.
- Security headers melalui Helmet, pengaturan CORS, serta penanganan pesan error internal.
- Pencatatan riwayat incident dan pemisahan database development dari database pengujian.

File `.env`, `.netpulse-state/`, `node_modules/`, dan hasil coverage tidak boleh dimasukkan ke repository. Informasi keamanan dan batasan deployment tersedia di [docs/SECURITY.md](docs/SECURITY.md).

### Review Source Code dengan Ollama (Opsional)

Script `scripts/ollama-review.js` dapat digunakan untuk meminta review defensif terhadap beberapa file source code menggunakan model Qwen melalui Ollama lokal. Pastikan service Ollama aktif dan model yang sesuai sudah tersedia sebelum menjalankannya.

```bash
ollama list
node scripts/ollama-review.js
```

Script tidak menjalankan perintah yang dihasilkan model maupun mengirim credential ke layanan eksternal. Integrasi ini belum diuji pada lingkungan Ollama yang aktif.

## Testing dan Evaluasi

Pastikan database pengujian sudah tersedia sebelum menjalankan pengujian.

```bash
npm test
npm run test:coverage
npm audit --omit=dev
```

Pengujian menggunakan Jest dan Supertest untuk memeriksa authentication, validasi input, pengelolaan perangkat, pembatasan akses antar-pengguna, telemetry, heartbeat, lifecycle incident, dan rotasi credential.

Hasil verifikasi lokal pada 30 November 2026:

| Pengujian | Hasil |
| --- | --- |
| Test suites | 7/7 lulus |
| Test cases | 28/28 lulus |
| Statement coverage | 94,58% |
| Branch coverage | 78,64% |
| Function coverage | 92,22% |
| Line coverage | 98,56% |
| Audit dependency produksi | 0 advisory terlaporkan saat pengujian |

Hasil tersebut berlaku untuk versi kode dan dependency yang diuji. Audit penuh masih melaporkan advisory moderate pada dependency development; tidak dilakukan downgrade atau pembaruan paksa. Laporan pengujian lebih lengkap tersedia pada [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Status Pengembangan

NetPulse telah mencapai tahap MVP backend yang berfungsi dan teruji secara lokal. Proyek belum memiliki frontend atau layanan demo publik. Dokumentasi API melalui Swagger UI dapat digunakan sebagai antarmuka pengujian.

Pengembangan lanjutan meliputi pengujian penetration testing dengan Strix, verifikasi review AI lokal menggunakan Ollama, pengujian deployment Docker dan GitHub Actions, serta penerapan TLS, least-privilege database role, dan konfigurasi keamanan tambahan sebelum deployment produksi.

