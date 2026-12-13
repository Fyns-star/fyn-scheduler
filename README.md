# fyn-scheduler
Sistem otomasi jadwal shift dan hari libur
# ⚡ FYN Scheduler

Sistem otomasi penjadwalan shift operasional dan pembagian hari libur mingguan berbasis **Google Apps Script** dan **GitHub Actions**.

## 🚀 Fitur Utama
* **Auto-Off Mingguan:** Mengalokasikan hari libur secara merata per siklus 7 hari.
* **Rotasi Shift Otomatis:** Mengatur distribusi shift (`P`, `S`, `M`) secara berurutan pada rentang jadwal aktif.
* **Batch Array Processing:** Membaca dan menulis data dalam satu siklus memori untuk kecepatan eksekusi tinggi.
* **Cloud Automation (GitHub Actions):** Menjalankan pengecekan skrip secara terjadwal setiap minggu dan mencatat riwayat otomatis ke folder `logs/`.

## 📂 Struktur Repositori
* `FynScheduler.gs` — Skrip utama Google Apps Script (`FYN Penjadwal`).
* `.github/workflows/schedule-check.yml` — Alur kerja otomasi GitHub Actions.
* `logs/schedule.log` — Catatan eksekusi otomatis dari GitHub Actions.

## 🛠️ Cara Menggunakan di Google Sheets
1. Buka dokumen **Google Sheets** jadwal Anda.
2. Pilih menu **Extensions** > **Apps Script**.
3. Salin seluruh kode dari `FynScheduler.gs` lalu simpan.
4. Muat ulang halaman Google Sheets hingga muncul menu **FYN Penjadwal** > **Buat Jadwal Otomatis**.
