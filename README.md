# Marketplace Asuransi

Marketplace Asuransi adalah proyek front-end untuk platform marketplace asuransi yang dikembangkan sebagai tugas mata kuliah Pemrograman Front End Semester Ganjil 2025/2026.

Proyek ini dibuat dari nol tanpa framework atau library menggunakan HTML, CSS, dan JavaScript murni.

---

## Fitur Utama

### Autentikasi Pengguna
- Login
  - Input email dan password
  - Validasi format email
  - Semua field wajib diisi
- Sign Up
  - Semua data wajib diisi
  - Email harus valid
  - Password minimal 8 karakter dan sesuai dengan konfirmasi
  - Nama lengkap dan nomor ponsel dengan format benar

### Halaman Produk
- Home: Menampilkan berbagai produk asuransi (Kesehatan, Mobil, Jiwa)
- Detail Produk: Informasi lengkap setiap produk asuransi

### Perhitungan Premi
- Halaman khusus untuk:
  - Asuransi Mobil
  - Asuransi Kesehatan
  - Asuransi Jiwa
- Pengguna mengisi data spesifik, lalu premi dihitung otomatis

### Alur Pembelian
1. Pengguna memilih produk
2. Mengisi data pembelian
3. Masuk ke halaman Checkout untuk melihat total premi
4. Memilih metode pembayaran (simulasi)
5. Setelah berhasil, diarahkan ke Histori Pembelian

### Histori Pembelian
- Menyimpan dan menampilkan daftar transaksi
- Status pembayaran dapat dilihat di sini
