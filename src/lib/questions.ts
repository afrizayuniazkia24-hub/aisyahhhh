export interface Question {
  question: string;
  options: string[];
  answer: number; // index jawaban benar
  explanation: string;
  funFact: string;
  topic: string;
  icon: string;
}

export const QUESTION_TIME = 15; // detik per soal
export const MAX_PLAYERS = 10;

export const QUESTIONS: Question[] = [
  {
    topic: "Gempa & Tsunami",
    icon: "🌊",
    question: "Kota Padang terkenal rawan bencana apa?",
    options: [
      "Gempa bumi dan tsunami",
      "Gunung meletus",
      "Badai tornado",
      "Kekeringan parah",
    ],
    answer: 0,
    explanation:
      "Padang berada di pesisir barat Sumatera yang rawan gempa bumi dan tsunami. Warga wajib selalu siaga!",
    funFact: "Padang punya banyak jalur evakuasi tsunami yang ditandai rambu khusus!",
  },
  {
    topic: "Saat Gempa",
    icon: "🏠",
    question: "Saat gempa bumi terjadi, tindakan pertama yang paling benar adalah…",
    options: [
      "Berlari keluar gedung secepatnya",
      "Berlindung di bawah meja yang kokoh (Drop, Cover, Hold On)",
      "Naik lift ke lantai atas",
      "Berdiri di dekat jendela kaca",
    ],
    answer: 1,
    explanation:
      "Lindungi kepala di bawah meja kokoh, jangan panik, dan jangan pakai lift saat gempa. Tunggu getaran berhenti dulu.",
    funFact: "Gerakan Drop, Cover, Hold On bisa menyelamatkan nyawamu dari reruntuhan!",
  },
  {
    topic: "Evakuasi Tsunami",
    icon: "🏃",
    question: "Setelah gempa besar di pesisir pantai, apa yang harus segera dilakukan?",
    options: [
      "Menunggu di tepi pantai sampai ombak datang",
      "Segera berlari ke tempat tinggi mengikuti jalur evakuasi",
      "Berenang menjauhi pantai",
      "Kembali ke rumah untuk mengambil barang dulu",
    ],
    answer: 1,
    explanation:
      "Jangan tunggu peringatan! Langsung lari ke dataran tinggi atau gedung bertingkat mengikuti jalur evakuasi tsunami.",
    funFact: "Tsunami bisa datang hanya 10-15 menit setelah gempa di pesisir Padang!",
  },
  {
    topic: "Kenapa Padang Rawan?",
    icon: "🌏",
    question: "Mengapa Kota Padang rawan tsunami?",
    options: [
      "Karena banyak gunung berapi di sekitarnya",
      "Karena berada di pesisir dekat zona megathrust dan patahan Sesar Sumatera",
      "Karena dekat dengan sungai besar",
      "Karena sering turun hujan deras",
    ],
    answer: 1,
    explanation:
      "Lempeng Indo-Australia menabrak lempeng Eurasia di zona megathrust dan Sesar Sumatera, sehingga gempa besar dapat memicu tsunami.",
    funFact: "Patahan Sesar Sumatera membentang sepanjang 1900 km di sepanjang Pulau Sumatera!",
  },
  {
    topic: "Jalur Evakuasi",
    icon: "🪧",
    question: "Apa fungsi rambu dan jalur evakuasi tsunami di Padang?",
    options: [
      "Menunjukkan tempat parkir",
      "Memandu warga menuju tempat yang aman dan tinggi",
      "Penanda batas kota",
      "Menunjukkan arah ke pasar",
    ],
    answer: 1,
    explanation:
      "Rambu jalur evakuasi menunjukkan jalan tercepat menuju tempat aman seperti bukit, dataran tinggi, atau gedung evakuasi.",
    funFact: "Di Padang, rambu jalur evakuasi tsunami berwarna khas dan mudah dikenali!",
  },
  {
    topic: "Tas Siaga",
    icon: "🎒",
    question: "Apa isi tas siaga bencana (go bag) yang sebaiknya disiapkan?",
    options: [
      "Mainan dan buku cerita",
      "Dokumen penting, air minum, makanan ringan, obat-obatan, dan senter",
      "Baju pesta dan sepatu olahraga",
      "Hanya uang tunai",
    ],
    answer: 1,
    explanation:
      "Tas siaga berisi kebutuhan darurat 72 jam: dokumen, air, makanan, obat, senter, dan P3K. Siapkan sebelum bencana datang!",
    funFact: "Tas siaga sebaiknya mudah dibawa dan selalu diletakkan di tempat yang diketahui semua anggota keluarga!",
  },
  {
    topic: "Banjir Perkotaan",
    icon: "🌧️",
    question: "Banjir di lingkungan kota sering terjadi karena…",
    options: [
      "Angin kencang melanda",
      "Hujan deras dan saluran drainase tersumbat sampah",
      "Gempa bumi kecil",
      "Kekeringan berkepanjangan",
    ],
    answer: 1,
    explanation:
      "Drainase yang tersumbat sampah membuat air tidak lancar, lalu meluap saat hujan deras. Membuang sampah pada tempatnya membantu mencegah banjir!",
    funFact: "Satu kantong sampah di selokan bisa membuat air meluap ke jalan!",
  },
  {
    topic: "Tanah Longsor",
    icon: "⛰️",
    question: "Apa tanda-tanda awal tanah longsor yang harus waspada?",
    options: [
      "Suara retak-retak tanah dan pohon yang miring",
      "Langit cerah dan udara panas",
      "Air sungai menjadi jernih",
      "Burung berkicau meriah",
    ],
    answer: 0,
    explanation:
      "Retakan tanah, pohon miring, dan batu yang bergeser adalah tanda tanah mulai bergerak. Segera menjauhi lereng dan laporkan ke petugas!",
    funFact: "Tanah longsor sering terjadi setelah hujan deras berhari-hari di daerah perbukitan.",
  },
  {
    topic: "Mitigasi",
    icon: "📋",
    question: "Apa yang dilakukan SEBELUM bencana terjadi (mitigasi)?",
    options: [
      "Menyiapkan rencana evakuasi keluarga dan mengetahui titik kumpul",
      "Menunda semua kegiatan sekolah",
      "Tidur siang lebih lama",
      "Menonton televisi terus-menerus",
    ],
    answer: 0,
    explanation:
      "Mitigasi adalah langkah pencegahan: susun rencana evakuasi, latihan gempa, siapkan tas siaga, dan kenali jalur evakuasi di lingkunganmu.",
    funFact: "Sekolah di Padang rutin mengadakan simulasi gempa dan evakuasi!",
  },
  {
    topic: "Peringatan Dini",
    icon: "📡",
    question: "Lembaga mana yang memberi peringatan dini gempa dan tsunami di Indonesia?",
    options: ["BPJS Kesehatan", "BMKG", "Dinas Pariwisata", "Kantor Pos"],
    answer: 1,
    explanation:
      "BMKG (Badan Meteorologi, Klimatologi, dan Geofisika) memantau gempa dan menerbitkan peringatan dini tsunami untuk masyarakat.",
    funFact: "BMKG memantau gempa 24 jam setiap hari dari seluruh penjuru Indonesia!",
  },
];

export const AVATARS = [
  "🐯", "🦁", "🐼", "🦊", "🐸", "🐵", "🦄", "🐲",
  "🦉", "🐶", "🦁", "🐳", "🦖", "🐢", "🦝", "🐨",
  "🦋", "🐝", "🦎", "🐙",
];

export function calculatePoints(remainingMs: number): number {
  const remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));
  return 100 + remainingSec * 10; // makin cepat, makin banyak poin!
}
