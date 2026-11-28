/**
 * Data Target Marker WebAR (MindAR targets.mind)
 * Sinkron dengan 3 target yang tersedia pada public/ar/targets.mind & public/ar/models/*.glb:
 * - Target 0: CPU
 * - Target 1: RAM
 * - Target 2: SSD
 */

export const AR_TARGETS = [
  {
    index: 0,
    id: 'cpu',
    code: 'TARGET 01: CPU',
    shortLabel: 'CPU',
    name: 'CPU (Central Processing Unit)',
    fullName: 'Intel Core i7-14650HX Mobile Processor',
    category: 'Otak Komputasi',
    markerImg: '/ar/markers/marker-cpu.png',
    photoImg: '/images/components/pin-8.jpg',
    threeType: 'cpu',
    learningKey: 'cpu',
    specsHighlight: '16 Core • 24 Thread • Hingga 5.0 GHz',
    accentText: 'text-emerald-700',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-500 ring-emerald-500/20 bg-emerald-50/40',
    accentBadge: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    shortSummary:
      'Otak utama laptop yang membaca perintah program dan mengatur kerja seluruh perangkat keras.',
    functionPoints: [
      'Menjalankan sistem operasi dan berbagai aplikasi belajar.',
      'Menghitung logika dan mengolah data dari RAM dengan cepat.',
      'Mengatur pembagian tugas ke komponen grafis dan penyimpanan.',
    ],
    advantages: [
      'Arsitektur hybrid efisien untuk kerja berat sekaligus hemat daya.',
      'Kecepatan boost tinggi membuat loading aplikasi lebih responsif.',
      'Memiliki memori Cache internal agar data penting langsung diakses.',
    ],
    specs: {
      'Jumlah Core': '16 Core (8 Performance + 8 Efficient)',
      'Jumlah Thread': '24 Thread Pemrosesan',
      'Kecepatan Maks': 'Hingga 5.0 GHz Turbo',
      'Cache L3': '24 MB Smart Cache',
      'Daya Dasar': '55 Watt (TDP Mobile)',
      'Tipe Soket': 'BGA1964 (Tertanam di Motherboard)',
    },
    ttsNarration:
      'CPU atau Central Processing Unit adalah otak utama laptop yang memproses instruksi dan menjalankan seluruh aplikasi dengan cepat.',
  },
  {
    index: 1,
    id: 'ram',
    code: 'TARGET 02: RAM',
    shortLabel: 'RAM',
    name: 'RAM (Random Access Memory)',
    fullName: 'Dual-Channel DDR5 SO-DIMM Memory',
    category: 'Memori Kerja',
    markerImg: '/ar/markers/marker-ram.png',
    photoImg: '/images/components/pin-4.jpg',
    threeType: 'ram',
    learningKey: 'ram',
    specsHighlight: 'DDR5-5600 MT/s • Dual-Channel • 1.1V',
    accentText: 'text-violet-700',
    accentBg: 'bg-violet-50',
    accentBorder: 'border-violet-500 ring-violet-500/20 bg-violet-50/40',
    accentBadge: 'bg-violet-50 border-violet-200 text-violet-700',
    shortSummary:
      'Ruang kerja sementara berkecepatan tinggi untuk menampung aplikasi yang sedang aktif berjalan.',
    functionPoints: [
      'Menyimpan data aplikasi yang sedang dibuka agar cepat diakses CPU.',
      'Menjaga laptop tetap lancar saat membuka banyak tab browser.',
      'Menjadi jembatan sementara sebelum data disimpan ke SSD.',
    ],
    advantages: [
      'Transfer data generasi DDR5 jauh lebih cepat dibanding DDR4.',
      'Konsumsi listrik rendah (1.1V) sehingga lebih hemat baterai.',
      'Jalur ganda (dual-channel) mencegah hambatan saat multitasking.',
    ],
    specs: {
      'Tipe Memori': 'DDR5 SO-DIMM 262-Pin',
      'Kecepatan': '5600 MT/s',
      'Saluran Data': 'Dual-Channel (Jalur Ganda)',
      'Bandwidth': 'Hingga 89.6 GB/detik',
      'Tegangan': '1.1 Volt (Hemat Daya)',
      'Fitur Keamanan': 'On-Die ECC Koreksi Kesalahan',
    },
    ttsNarration:
      'RAM DDR5 adalah memori kerja sementara berkecepatan tinggi yang menjaga aplikasi tetap lancar saat multitasking.',
  },
  {
    index: 2,
    id: 'ssd',
    code: 'TARGET 03: SSD',
    shortLabel: 'SSD',
    name: 'SSD (Solid State Drive)',
    fullName: '1 TB M.2 2280 NVMe PCIe 4.0 SSD',
    category: 'Penyimpanan Permanen',
    markerImg: '/ar/markers/marker-ssd.png',
    photoImg: '/images/components/pin-3.jpg',
    threeType: 'ssd',
    learningKey: 'ssd',
    specsHighlight: 'NVMe PCIe 4.0 • Baca 7000 MB/s • 1 TB',
    accentText: 'text-amber-700',
    accentBg: 'bg-amber-50',
    accentBorder: 'border-amber-500 ring-amber-500/20 bg-amber-50/40',
    accentBadge: 'bg-amber-50 border-amber-200 text-amber-700',
    shortSummary:
      'Media penyimpanan permanen tanpa piringan berputar yang sangat cepat dan tahan guncangan.',
    functionPoints: [
      'Menyimpan sistem operasi, software, dokumen, dan file belajar.',
      'Mempercepat proses menyalakan laptop (booting) menjadi hitungan detik.',
      'Memuat file proyek dan game berukuran besar secara instan.',
    ],
    advantages: [
      'Jauh lebih cepat dan senyap dibanding harddisk (HDD) lama.',
      'Ukuran ringkas M.2 mudah dipasang di motherboard laptop modern.',
      'Tahan guncangan karena seluruhnya menggunakan chip flash NAND.',
    ],
    specs: {
      'Ukuran Fisik': 'M.2 2280 (22mm × 80mm)',
      'Jalur Antarmuka': 'PCIe Gen 4.0 x4 NVMe 1.4',
      'Kecepatan Baca': 'Hingga 7.000 MB/detik',
      'Kecepatan Tulis': 'Hingga 5.500 MB/detik',
      'Teknologi Chip': '3D TLC NAND Flash',
      'Konektor': 'Key-M Gold Edge Pin',
    },
    ttsNarration:
      'SSD M.2 NVMe adalah penyimpanan permanen berbasis chip flash berkecepatan tinggi untuk menyimpan file dan booting instan.',
  },
];

export function getARTargetById(id) {
  return AR_TARGETS.find((t) => t.id === id) || AR_TARGETS[0];
}

export function getARTargetByIndex(idx) {
  return AR_TARGETS.find((t) => t.index === Number(idx)) || null;
}
