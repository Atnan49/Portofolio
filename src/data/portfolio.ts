export interface ProjectItem {
  id: string;
  title: string;
  year: string;
  role?: string;
  stack: string;
  summary: string;
  liveUrl: string;
  liveLabel: string;
  repoUrl?: string;
  imageSrc: string;
  imageAlt: string;
  /** Warna dinding saat karya ini sedang dilihat. Pilih yang gelap agar teks tetap terbaca. */
  tint: string;
}

export interface StackCategory {
  title: string;
  items: string;
}

export const PORTFOLIO_PROFILE = {
  brandName: "Atnan Septian",
  fullName: "Atnan Septian Wijanarko",
  role: "Pengembang aplikasi, web, dan IoT",
  siteUrl: "https://www.atnan.my.id/",
  heroIntro:
    "Mahasiswa Teknik Informatika Universitas Muhammadiyah Surakarta. Aku membuat aplikasi kasir, situs acara kampus, dan media belajar interaktif yang bisa dibuka offline.",
  portraitSrc: "/images/atnan-portrait.webp",
  portraitWidth: 747,
  portraitHeight: 899,
  portraitAlt: "Potret monokrom Atnan Septian Wijanarko dengan pencahayaan studio",
  aboutLead:
    "Dari situs acara kampus sampai aplikasi kasir untuk UMKM.",
  aboutBody:
    "Aku kuliah Teknik Informatika di Universitas Muhammadiyah Surakarta sejak 2024. Proyek yang kukerjakan kebanyakan web dan PWA: media belajar untuk sekolah, situs acara himpunan, dan alat kasir untuk usaha kecil. Untuk IoT, aku memakai ESP8266 dan modul RFID.",
  email: "atnanseptian1@gmail.com",
  githubUrl: "https://github.com/Atnan49",
  githubHandle: "github.com/Atnan49",
  footerText: "Atnan Septian Wijanarko / Teknik Informatika UMS",
} as const;

export const STACK_CATEGORIES: StackCategory[] = [
  {
    title: "Web & Frontend",
    items: "React, Next.js, TypeScript, Tailwind CSS, Alpine.js, HTML5, CSS3",
  },
  {
    title: "Backend & Data",
    items: "Laravel (PHP), Prisma, PostgreSQL, MySQL, Firebase",
  },
  {
    title: "App, PWA & IoT",
    items: "Service Worker, Dexie.js, Python, ESP8266, RFID PN532/RC522",
  },
];

export const SELECTED_PROJECTS: ProjectItem[] = [
  {
    id: "parti-ums",
    tint: "#3d2519",
    title: "PARTI HIMATIF UMS 2026",
    year: "2026",
    stack: "Laravel, Blade, Tailwind CSS, Alpine.js, PWA",
    summary:
      "Platform web resmi Parade Teknik Informatika (PARTI) HIMATIF UMS. Menyediakan katalog sub-acara kompetisi, alur waktu kegiatan, pencarian FAQ dinamis, dukungan PWA offline, serta panel admin multi-tahun.",
    liveUrl: "https://partiums.himatifums.org/",
    liveLabel: "Buka situs",
    repoUrl: "https://github.com/Atnan49/Parti_mini_version",
    imageSrc: "/images/karya/parti.webp",
    imageAlt: "Pratinjau halaman depan platform web PARTI HIMATIF UMS 2026",
  },
  {
    id: "bukukasir",
    tint: "#38332a",
    title: "BukuKasir",
    year: "2026",
    stack: "Aplikasi Windows dan Android, penyimpanan lokal, pembayaran QRIS",
    summary:
      "Aplikasi kasir dan pembukuan UMKM yang berjalan offline dengan lisensi sekali bayar. Mendukung pemindai barcode, cetak struk thermal 58 dan 80 mm, stok, uang muka, piutang, laporan laba, serta cadangan data JSON.",
    liveUrl: "https://umkmpos.atnan.my.id/",
    liveLabel: "Buka situs",
    repoUrl: "https://github.com/Atnan49/Umkm-Pos",
    imageSrc: "/images/karya/bukukasir.webp",
    imageAlt: "Halaman depan BukuKasir dengan simulasi kasir dan struk belanja",
  },
  {
    id: "qomar",
    tint: "#1b2850",
    title: "QOMAR (Komik Digital Bahasa Arab)",
    year: "2026",
    stack: "HTML5, CSS3, JavaScript, PWA",
    summary:
      "Platform pembelajaran Bahasa Arab berbasis komik digital interaktif untuk siswa kelas IV MI dengan pendekatan UDL, latihan kosa kata, video, kuis, dan dukungan PWA offline.",
    liveUrl: "https://smartqomar.my.id/",
    liveLabel: "Buka situs",
    repoUrl: "https://github.com/Atnan49/Qomar",
    imageSrc: "/images/karya/qomar.webp",
    imageAlt: "Pratinjau platform belajar komik digital QOMAR",
  },
  {
    id: "ebook-fikih",
    tint: "#1d3a52",
    title: "Smart E-Book Digital Fikih",
    year: "2026",
    role: "Tim, bagian e-book dan aksesibilitas",
    stack: "HTML5, CSS3, JavaScript, Web Speech API, PWA",
    summary:
      "Media pembelajaran interaktif Fikih Kelas 2 SD tanpa framework dengan mode disleksia OpenDyslexic, zoom teks 100% hingga 160%, Text-to-Speech Bahasa Indonesia, dan akses offline.",
    liveUrl: "https://fiqihdigital.my.id/",
    liveLabel: "Buka situs",
    repoUrl: "https://github.com/Atnan49/Ebook-Fikih",
    imageSrc: "/images/karya/ebook-fikih.webp",
    imageAlt: "Pratinjau aplikasi buku digital interaktif Smart E-Book Fikih",
  },
  {
    id: "miftah-shorof",
    tint: "#0c2e25",
    title: "Miftah Kaidah Shorof",
    year: "2026",
    role: "Partner",
    stack: "HTML5, CSS3, JavaScript, PWA",
    summary:
      "Buku digital interaktif tentang kaidah perubahan bentuk kata Bahasa Arab untuk santri kelas VII SMP Tahfidz Al-Ikhlas Mantingan, disusun dengan pendekatan Cognitive Theory of Multimedia Learning.",
    liveUrl: "https://al-miftahkaidahshorof.my.id/",
    liveLabel: "Buka situs",
    imageSrc: "/images/karya/miftah-shorof.webp",
    imageAlt: "Pratinjau buku digital interaktif Miftah Kaidah Shorof",
  },
];
