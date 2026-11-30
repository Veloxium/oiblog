# Oi Blog .

Selamat datang di Oi Blog - Blog from everyone

![image](https://github.com/Veloxium/oiblog/assets/111406150/1fd7ec4a-cb3e-472a-8e87-5325f4a89588)



## Deskripsi Proyek

Oi Blog adalah platform blog yang memberikan kebebasan kepada pengguna untuk membuat dan membagikan konten mereka sendiri. Dengan berbagai topik yang tersedia, pengguna dapat mengekspresikan ide, pengalaman pribadi, atau membahas isu-isu menarik.

## Fitur Utama

- **Bebas Memilih Topik**: Pengguna dapat memilih topik yang sesuai dengan minat mereka.
- **Kebebasan Berekspresi**: Gaya penulisan campuran untuk memenuhi berbagai preferensi penulis.
- **Minimalis dan Mudah Digunakan**: Antarmuka pengguna yang sederhana dan mudah dinavigasi.
- **Fitur Komentar**: Interaksi dengan pembaca melalui fitur komentar yang mendukung diskusi.

## Konfigurasi Database dan Storage

- Database menggunakan PostgreSQL di Neon. Atur `DATABASE_URL` ke koneksi langsung untuk migrasi Prisma dan `DATABASE_URL_POOLED` ke koneksi pooled untuk aplikasi.
- Upload gambar baru menggunakan Cloudinary. Atur `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, dan `CLOUDINARY_API_SECRET` sebagai environment variables server; jangan gunakan prefix `NEXT_PUBLIC_`.
- URL gambar Firebase yang sudah tersimpan tetap dapat ditampilkan. Memindahkan file lama ke Cloudinary perlu dilakukan sebagai langkah migrasi data terpisah.

Kontak
Jika Anda memiliki pertanyaan atau masukan, silakan hubungi saya di [Instagram - @mchfrnnda_](https://www.instagram.com/mchfrnnda_/)

## Happy Blogging! 📝✨
