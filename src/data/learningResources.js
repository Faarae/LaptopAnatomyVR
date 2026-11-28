/**
 * Konfigurasi Konten Pembelajaran Ringkas (Ramah Pelajar) & Tautan YouTube
 * - Semua URL video YouTube dapat diisi langsung pada properti `videoUrl`.
 * - Jika `videoUrl` kosong, helper `getYoutubeUrl` otomatis mengarahkan ke pencarian YouTube
 *   dengan kueri edukasi yang valid & relevan (tanpa ID video fiktif).
 */

export const COMPONENT_LEARNING_DATA = {
  cpu: {
    key: 'cpu',
    title: 'Processor (CPU)',
    shortFunction:
      'Otak utama laptop yang memproses instruksi dan menjalankan berbagai aplikasi.',
    usageExample:
      'Menjalankan sistem operasi, browser, aplikasi belajar, coding, dan multitasking.',
    highlights: [
      'Menentukan kecepatan respons dan kelancaran laptop',
      'Memiliki banyak inti (Core) untuk bekerja paralel',
      'Dilengkapi Cache super cepat untuk data yang sering dipakai',
    ],
    videoUrl: '',
    searchQuery: 'cara kerja CPU processor komputer penjelasan singkat',
    youtubeLabel: 'Tonton Video CPU',
  },
  gpu: {
    key: 'gpu',
    title: 'Graphics Processing Unit (GPU)',
    shortFunction:
      'Chip pengolah grafis yang menampilkan gambar, video, animasi 3D, dan game di layar.',
    usageExample:
      'Rendering objek 3D, editing video, desain grafis, dan bermain game modern.',
    highlights: [
      'Memproses jutaan piksel secara bersamaan',
      'Memiliki memori khusus (VRAM) pada laptop Gaming/Creator',
      'Mempercepat efek visual, ray tracing, dan AI',
    ],
    videoUrl: '',
    searchQuery: 'cara kerja GPU kartu grafis laptop penjelasan singkat',
    youtubeLabel: 'Tonton Video GPU',
  },
  ram: {
    key: 'ram',
    title: 'Memory (RAM)',
    shortFunction:
      'Memori kerja sementara untuk menyimpan data aplikasi yang sedang aktif dibuka.',
    usageExample:
      'Membuka banyak tab browser, dokumen, dan aplikasi sekaligus tanpa lag.',
    highlights: [
      'Akses jauh lebih cepat dibanding SSD',
      'Data hilang saat laptop dimatikan (bersifat sementara)',
      'Kapasitas lebih besar membuat multitasking lebih lancar',
    ],
    videoUrl: '',
    searchQuery: 'cara kerja RAM komputer penjelasan sederhana',
    youtubeLabel: 'Tonton Video RAM',
  },
  ssd: {
    key: 'ssd',
    title: 'Storage (SSD NVMe)',
    shortFunction:
      'Penyimpanan permanen berkecepatan tinggi untuk sistem operasi, aplikasi, dan file pribadi.',
    usageExample:
      'Menyimpan Windows/OS, tugas sekolah, foto, video, dan mempercepat waktu booting.',
    highlights: [
      'Data tetap tersimpan meski laptop mati',
      'Membuka aplikasi dan booting dalam hitungan detik',
      'Menggunakan jalur NVMe PCIe tanpa komponen mekanis',
    ],
    videoUrl: '',
    searchQuery: 'cara kerja SSD NVMe penjelasan singkat',
    youtubeLabel: 'Tonton Video SSD',
  },
  cooling: {
    key: 'cooling',
    title: 'Cooling System',
    shortFunction:
      'Sistem pendingin (kipas dan pipa tembaga) yang membuang panas dari CPU dan GPU.',
    usageExample:
      'Menjaga suhu laptop tetap stabil dan tidak melambat saat kerja berat.',
    highlights: [
      'Pipa tembaga (heatpipe) menyerap panas dari chip',
      'Kipas sentrifugal meniupkan udara panas ke luar casing',
      'Mencegah overheating dan thermal throttling',
    ],
    videoUrl: '',
    searchQuery: 'cara kerja sistem pendingin laptop heatpipe kipas',
    youtubeLabel: 'Tonton Video Cooling',
  },
  fan: {
    key: 'fan',
    title: 'Cooling System',
    shortFunction:
      'Kipas dan heatpipe tembaga yang membuang panas berlebih agar performa laptop tetap stabil.',
    usageExample:
      'Menjaga suhu CPU dan GPU tetap aman saat bermain game atau merender video.',
    highlights: [
      'Menarik udara sejuk dan mendorong udara panas keluar',
      'Bekerja otomatis lebih cepat saat beban kerja meningkat',
      'Melindungi umur komponen silikon di motherboard',
    ],
    videoUrl: '',
    searchQuery: 'cara kerja sistem pendingin laptop heatpipe kipas',
    youtubeLabel: 'Tonton Video Cooling',
  },
  motherboard: {
    key: 'motherboard',
    title: 'Motherboard',
    shortFunction:
      'Papan sirkuit utama yang menghubungkan dan mengalirkan daya ke seluruh komponen laptop.',
    usageExample:
      'Menyatukan jalur data antara CPU, RAM, SSD, baterai, layar, dan port USB.',
    highlights: [
      'Terdiri dari banyak lapisan jalur tembaga presisi',
      'Mengatur komunikasi data antar komponen',
      'Menjadi fondasi utama seluruh perangkat keras laptop',
    ],
    videoUrl: '',
    searchQuery: 'mengenal komponen motherboard laptop dan fungsinya',
    youtubeLabel: 'Tonton Video Motherboard',
  },
  interconnect: {
    key: 'interconnect',
    title: 'Motherboard & Jalur Bus',
    shortFunction:
      'Papan sirkuit utama yang menghubungkan CPU, RAM, SSD, dan komponen lain melalui jalur data cepat.',
    usageExample:
      'Menghantarkan data antar komponen agar seluruh sistem bekerja sinkron.',
    highlights: [
      'Menggunakan jalur PCIe berkecepatan tinggi',
      'Menjaga kestabilan sinyal listrik di dalam laptop',
      'Menghubungkan seluruh modul internal dan port luar',
    ],
    videoUrl: '',
    searchQuery: 'mengenal komponen motherboard laptop dan fungsinya',
    youtubeLabel: 'Tonton Video Motherboard',
  },
  pcie: {
    key: 'pcie',
    title: 'Motherboard & Jalur Bus',
    shortFunction:
      'Jalur penghubung super cepat di motherboard antara CPU, GPU, dan SSD.',
    usageExample:
      'Mengirim data grafis dan penyimpanan dalam hitungan gigabyte per detik.',
    highlights: [
      'Jalur komunikasi berkecepatan tinggi',
      'Mengurangi hambatan transfer data di sistem',
      'Tertanam langsung pada lapisan papan PCB',
    ],
    videoUrl: '',
    searchQuery: 'penjelasan PCIe motherboard komputer',
    youtubeLabel: 'Tonton Video Jalur PCIe',
  },
  display: {
    key: 'display',
    title: 'Interface Layar (Display)',
    shortFunction:
      'Konektor dan pengolah sinyal gambar dari GPU menuju layar laptop atau monitor eksternal.',
    usageExample:
      'Menampilkan tampilan desktop, video HD, dan menghubungkan HDMI ke proyektor.',
    highlights: [
      'Mengirim sinyal gambar tanpa jeda ke layar',
      'Mendukung refresh rate tinggi dan warna akurat',
      'Menghubungkan output HDMI/DisplayPort ke layar luar',
    ],
    videoUrl: '',
    searchQuery: 'cara kerja kabel eDP displayport layar laptop',
    youtubeLabel: 'Tonton Video Display',
  },
  socket: {
    key: 'socket',
    title: 'Interface Layar (Display)',
    shortFunction:
      'Konektor video yang menyalurkan sinyal gambar dari prosesor grafis langsung ke layar.',
    usageExample:
      'Menampilkan gambar jernih ke layar laptop maupun monitor eksternal via HDMI.',
    highlights: [
      'Menggunakan kabel pita eDP berkecepatan tinggi',
      'Menyalurkan gambar beresolusi tinggi dengan lancar',
      'Terhubung langsung dengan sistem grafis laptop',
    ],
    videoUrl: '',
    searchQuery: 'cara kerja konektor layar laptop eDP',
    youtubeLabel: 'Tonton Video Display',
  },
  vrm: {
    key: 'vrm',
    title: 'Regulator Daya (VRM)',
    shortFunction:
      'Pengatur tegangan listrik agar daya yang masuk ke CPU dan GPU selalu aman dan stabil.',
    usageExample:
      'Menurunkan tegangan charger (~20V) menjadi tegangan rendah presisi (~1V) untuk prosesor.',
    highlights: [
      'Melindungi CPU dan GPU dari lonjakan listrik',
      'Menjaga pasokan daya tetap stabil saat beban berat',
      'Terdiri dari kapasitor, choke, dan MOSFET',
    ],
    videoUrl: '',
    searchQuery: 'apa itu VRM motherboard fungsi dan cara kerjanya',
    youtubeLabel: 'Tonton Video VRM',
  },
  heatsink: {
    key: 'heatsink',
    title: 'Regulator Daya (VRM)',
    shortFunction:
      'Pengatur daya listrik presisi di sekitar prosesor agar suplai energi tetap stabil.',
    usageExample:
      'Menyuplai arus listrik bersih saat laptop menjalankan program berat.',
    highlights: [
      'Menurunkan voltase agar aman untuk chip silikon',
      'Bekerja bersama sistem pendingin agar tidak panas',
      'Meningkatkan keawetan motherboard laptop',
    ],
    videoUrl: '',
    searchQuery: 'apa itu VRM motherboard fungsi dan cara kerjanya',
    youtubeLabel: 'Tonton Video VRM',
  },
  battery: {
    key: 'battery',
    title: 'Battery System',
    shortFunction:
      'Sumber energi portabel yang menyimpan daya listrik agar laptop dapat dipakai tanpa charger.',
    usageExample:
      'Menyalakan laptop saat belajar di kelas, perpustakaan, atau bepergian.',
    highlights: [
      'Menggunakan sel Lithium-Ion / Polymer berkapasitas tinggi',
      'Dilengkapi chip pengaman (BMS) anti overcharge',
      'Mendukung pengisian cepat via adaptor atau USB-C',
    ],
    videoUrl: '',
    searchQuery: 'cara kerja baterai lithium ion laptop dan perawatannya',
    youtubeLabel: 'Tonton Video Baterai',
  },
  io: {
    key: 'io',
    title: 'Wi-Fi & Port I/O',
    shortFunction:
      'Modul koneksi nirkabel dan port fisik untuk menghubungkan laptop ke internet dan perangkat luar.',
    usageExample:
      'Menghubungkan Wi-Fi, Bluetooth mouse/headset, flashdisk USB, dan kabel LAN.',
    highlights: [
      'Menyediakan akses internet nirkabel kecepatan tinggi',
      'Menghubungkan perangkat tambahan lewat USB dan audio jack',
      'Dilengkapi perlindungan anti listrik statis (ESD)',
    ],
    videoUrl: '',
    searchQuery: 'mengenal port IO dan kartu wifi laptop',
    youtubeLabel: 'Tonton Video Koneksi & Port',
  },
  wifi: {
    key: 'wifi',
    title: 'Wi-Fi & Port I/O',
    shortFunction:
      'Kartu jaringan nirkabel dan port I/O untuk koneksi Wi-Fi, Bluetooth, dan perangkat USB.',
    usageExample:
      'Terhubung ke jaringan sekolah, headset Bluetooth, dan flashdisk eksternal.',
    highlights: [
      'Mendukung koneksi Wi-Fi cepat dan stabil',
      'Terintegrasi dengan Bluetooth untuk aksesori nirkabel',
      'Mendampingi port USB-C, USB-A, dan audio jack',
    ],
    videoUrl: '',
    searchQuery: 'cara kerja kartu wifi laptop M.2 dan bluetooth',
    youtubeLabel: 'Tonton Video Wi-Fi & Port',
  },
};

export const LAPTOP_LEARNING_DATA = {
  'laptop-b': {
    laptopId: 'laptop-b',
    tableTitle: 'GAMING LAPTOP',
    shortSubtitle: 'Performa tinggi untuk gaming & 3D',
    badgeLabel: 'Performa Tinggi',
    modelName: 'AeroBook Strix G16',
    videoUrl: '',
    searchQuery: 'komponen laptop gaming dan cara kerjanya penjelasan lengkap',
    youtubeLabel: 'Tonton Video Laptop Gaming',
  },
  'laptop-c': {
    laptopId: 'laptop-c',
    tableTitle: 'CREATOR LAPTOP',
    shortSubtitle: 'Desain, editing video & kreativitas',
    badgeLabel: 'Desain & Studio',
    modelName: 'AeroBook Studio Pro 16',
    videoUrl: '',
    searchQuery: 'spesifikasi komponen laptop untuk editing dan desain 3D',
    youtubeLabel: 'Tonton Video Laptop Creator',
  },
  'laptop-a': {
    laptopId: 'laptop-a',
    tableTitle: 'PRODUCTIVITY LAPTOP',
    shortSubtitle: 'Belajar & pekerjaan sehari-hari',
    badgeLabel: 'Belajar & Harian',
    modelName: 'AeroBook Slim 14',
    videoUrl: '',
    searchQuery: 'mengenal bagian dalam laptop tipis untuk pelajar',
    youtubeLabel: 'Tonton Video Laptop Pelajar',
  },
};

export function getYoutubeUrl(entry) {
  if (!entry) {
    return 'https://www.youtube.com/results?search_query=cara+kerja+komponen+laptop';
  }
  if (entry.videoUrl && entry.videoUrl.trim().length > 0) {
    return entry.videoUrl.trim();
  }
  const query = entry.searchQuery || entry.title || 'komponen perangkat keras laptop';
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function getComponentLearning(keyOrType) {
  const normalized = (keyOrType || 'cpu').toLowerCase().trim();
  return COMPONENT_LEARNING_DATA[normalized] || COMPONENT_LEARNING_DATA.cpu;
}

export function getLaptopLearning(laptopId) {
  return LAPTOP_LEARNING_DATA[laptopId] || LAPTOP_LEARNING_DATA['laptop-a'];
}
