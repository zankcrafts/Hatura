import { getSupabaseClient } from "./supabase";
import { compressImageInBrowser } from "./imageCompression";

/**
 * ============================================================================
 * DATABASE-READY INVITATION & RSVP SERVICE (SUPABASE + LOCALSTORAGE FALLBACK)
 * ============================================================================
 * Menggunakan Supabase (`invitations`, `rsvps`, & Storage bucket `invitation-media`)
 * saat `.env.local` sudah terisi, dan otomatis fallback ke `localStorage` + 3 demo
 * bawaan saat env belum dikonfigurasi.
 */

export type ThemeType =
  | "minimalis"
  | "klasik"
  | "islami"
  | "royal-3d-motion"
  | "editorial-typo";

export interface PersonProfile {
  nickname: string;
  fullName: string;
  parents: string;
  instagram: string;
  photoUrl: string;
}

export interface EventDetail {
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g., "08.00 - 10.00 WIB"
  venue: string;
  address: string;
  mapsUrl: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface LoveStoryItem {
  id: string;
  title: string;
  date: string; // bebas, mis. "Maret 2019"
  description: string;
}

export interface PhysicalGift {
  enabled: boolean;
  recipientName: string;
  phone: string;
  address: string;
}

export interface InvitationData {
  id?: string;
  slug: string;
  theme: ThemeType;
  coverPhotoUrl: string;
  quoteText: string;
  quoteSource: string;
  groom: PersonProfile;
  bride: PersonProfile;
  akad: EventDetail;
  resepsi: EventDetail;
  gallery: string[];
  musicTrack: string;
  bankAccounts: BankAccount[];
  /** Fitur: Love Story (opsional, bisa On/Off) */
  loveStoryEnabled: boolean;
  loveStory: LoveStoryItem[];
  /** Fitur: Kirim Kado Fisik (opsional) */
  physicalGift: PhysicalGift;
  /** Mode Preview (false) vs Aktif/Published (true) */
  isPublished?: boolean;
  createdAt?: string;
  updatedAt: string;
}

type ProFields =
  | "loveStoryEnabled"
  | "loveStory"
  | "physicalGift"
  | "isPublished";
type BaseInvitation = Omit<InvitationData, ProFields>;

export function createDefaultLoveStory(): LoveStoryItem[] {
  const stamp = Date.now();
  return [
    {
      id: `story-${stamp}-1`,
      title: "Awal Bertemu",
      date: "Maret 2020",
      description:
        "Takdir mempertemukan kami di sebuah acara sederhana. Obrolan singkat yang tak disangka menjadi awal dari cerita panjang.",
    },
    {
      id: `story-${stamp}-2`,
      title: "Lamaran",
      date: "Agustus 2026",
      description:
        "Dengan restu kedua keluarga, kami mengikat niat baik untuk melangkah bersama ke jenjang yang lebih serius.",
    },
    {
      id: `story-${stamp}-3`,
      title: "Hari Bahagia",
      date: "2027",
      description:
        "Kini kami siap mengucap janji suci dan memulai lembaran baru sebagai pasangan suami istri.",
    },
  ];
}

export function createDefaultPhysicalGift(): PhysicalGift {
  return { enabled: false, recipientName: "", phone: "", address: "" };
}

/**
 * Melengkapi data lama (tersimpan sebelum fitur Pro ada) dengan nilai default,
 * sehingga UI tidak pernah membaca field yang `undefined`.
 */
export function normalizeInvitation(
  raw: BaseInvitation & Partial<Pick<InvitationData, ProFields>>
): InvitationData {
  return {
    ...raw,
    gallery: Array.isArray(raw.gallery) ? raw.gallery : [],
    bankAccounts: Array.isArray(raw.bankAccounts) ? raw.bankAccounts : [],
    loveStoryEnabled:
      typeof raw.loveStoryEnabled === "boolean" ? raw.loveStoryEnabled : false,
    loveStory: Array.isArray(raw.loveStory) ? raw.loveStory : [],
    physicalGift: {
      ...createDefaultPhysicalGift(),
      ...(raw.physicalGift || {}),
    },
    isPublished:
      typeof raw.isPublished === "boolean" ? raw.isPublished : false,
  };
}

export type AttendanceStatus = "hadir" | "tidak_hadir" | "ragu";

export interface RsvpMessage {
  id: string;
  invitationSlug: string;
  guestName: string;
  attendance: AttendanceStatus;
  pax: number;
  message: string;
  createdAt: string;
}

export interface WaGuestEntry {
  id: string;
  name: string;
  sent: boolean;
}

export const MUSIC_PRESETS = [
  {
    id: "preset:piano-romantis",
    label: "Romantic Ivory Piano (Lembut & Elegan)",
    description: "Alunan piano akustik hangat cocok untuk tema Minimalis",
  },
  {
    id: "preset:gending-jawa",
    label: "Gending Jawa Kontemporer (Klasik & Sakral)",
    description: "Harmoni pentatonik lembut bernuansa keraton Jawa",
  },
  {
    id: "preset:instrumen-islami",
    label: "Harpa & Nay Islami (Teduh & Syahdu)",
    description: "Melodi akustik menenangkan tanpa vokal berlebihan",
  },
] as const;

const STORAGE_KEYS = {
  INVITATIONS: "hatura_invitations_v1",
  RSVPS: "hatura_rsvps_v1",
  WA_GUESTS_PREFIX: "hatura_wa_guests_v1_",
};

const LEGACY_STORAGE_KEYS = {
  INVITATIONS: "serenata_invitations_v1",
  RSVPS: "serenata_rsvps_v1",
};

/**
 * 3 Data Demo Bawaan untuk Katalog:
 * 1. andi-siti (Minimalis Elegan)
 * 2. bima-ayu (Klasik Adat / Jawa)
 * 3. fajar-zahra (Islami Modern - Tanpa Foto)
 */
const BASE_DEMO_INVITATIONS: BaseInvitation[] = [
  {
    slug: "andi-siti",
    theme: "minimalis",
    coverPhotoUrl:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
    quoteText:
      "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.",
    quoteSource: "QS. Ar-Rum: 21",
    groom: {
      nickname: "Andi",
      fullName: "Andi Pratama Wijaya, S.Ars.",
      parents: "Putra Pertama dari Bapak H. Hendra Wijaya & Ibu Hj. Ratna Sari",
      instagram: "@andipratama",
      photoUrl:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
    },
    bride: {
      nickname: "Siti",
      fullName: "dr. Siti Nurhaliza Putri",
      parents: "Putri Kedua dari Bapak Ir. Bambang Kusuma & Ibu Dewi Lestari",
      instagram: "@sitinurhaliza",
      photoUrl:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
    },
    akad: {
      title: "Akad Nikah",
      date: "2027-02-14",
      time: "08.00 - 10.00 WIB",
      venue: "Glasshouse Plataran Menteng",
      address: "Jl. HOS. Cokroaminoto No. 42, Menteng, Jakarta Pusat",
      mapsUrl: "https://maps.google.com/?q=Plataran+Menteng+Jakarta",
    },
    resepsi: {
      title: "Resepsi Pernikahan",
      date: "2027-02-14",
      time: "11.00 - 14.00 WIB",
      venue: "The Dharmawangsa Garden Hall",
      address: "Jl. Brawijaya Raya No. 26, Kebayoran Baru, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=The+Dharmawangsa+Jakarta",
    },
    gallery: [
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80",
    ],
    musicTrack: "preset:piano-romantis",
    bankAccounts: [
      {
        id: "acc-andi-1",
        bankName: "Bank BCA",
        accountNumber: "7140982311",
        accountHolder: "Andi Pratama Wijaya",
      },
      {
        id: "acc-andi-2",
        bankName: "Bank Mandiri",
        accountNumber: "1240009876543",
        accountHolder: "Siti Nurhaliza Putri",
      },
    ],
    updatedAt: "2026-12-17T08:00:00.000Z",
  },
  {
    slug: "bima-ayu",
    theme: "klasik",
    coverPhotoUrl:
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80",
    quoteText:
      "Memayu hayuning bawana, ambrasta dur hangkara. Semoga ikatan suci ini menjadi teduh bagi jiwa, menumbuhkan kasih sayang yang lestari, serta diberkahi ketenteraman lahir dan batin.",
    quoteSource: "Falsafah Jawa & Doa Restu",
    groom: {
      nickname: "Bima",
      fullName: "R.M. Bima Sakti Suryaningrat, S.T., M.Sc.",
      parents: "Putra Bungsu dari K.R.T. Suryo Hadiningrat & R.Ayu Retno Dumilah",
      instagram: "@bimasakti.sr",
      photoUrl:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
    },
    bride: {
      nickname: "Ayu",
      fullName: "Rr. Ayu Sekar Arum Kusumawardhani, S.Psi.",
      parents: "Putri Pertama dari Bapak Drs. H. Pramono Jati & Ibu Hj. Endang Sulastri",
      instagram: "@ayusekar.arum",
      photoUrl:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
    },
    akad: {
      title: "Akad & Panggih Adat",
      date: "2027-03-20",
      time: "07.30 - 10.00 WIB",
      venue: "Pendopo Agung Royal Ambarrukmo",
      address: "Jl. Laksda Adisucipto No. 81, Caturtunggal, Sleman, DI Yogyakarta",
      mapsUrl: "https://maps.google.com/?q=Royal+Ambarrukmo+Yogyakarta",
    },
    resepsi: {
      title: "Pahargyan Agung (Resepsi)",
      date: "2027-03-20",
      time: "18.30 - 21.30 WIB",
      venue: "Kasultanan Ballroom Royal Ambarrukmo",
      address: "Jl. Laksda Adisucipto No. 81, Caturtunggal, Sleman, DI Yogyakarta",
      mapsUrl: "https://maps.google.com/?q=Royal+Ambarrukmo+Yogyakarta",
    },
    gallery: [
      "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=900&q=80",
    ],
    musicTrack: "preset:gending-jawa",
    bankAccounts: [
      {
        id: "acc-bima-1",
        bankName: "Bank BNI",
        accountNumber: "0882345619",
        accountHolder: "Bima Sakti Suryaningrat",
      },
      {
        id: "acc-bima-2",
        bankName: "Bank BRI",
        accountNumber: "034101002938501",
        accountHolder: "Ayu Sekar Arum",
      },
    ],
    updatedAt: "2026-12-17T08:00:00.000Z",
  },
  {
    slug: "fajar-zahra",
    theme: "islami",
    coverPhotoUrl: "",
    quoteText:
      "Barakallahu laka wa baraka 'alaika wa jama'a bainakuma fii khair. Semoga Allah memberkahimu di waktu bahagia dan memberkahimu di waktu susah, serta mengumpulkan kalian berdua dalam kebaikan.",
    quoteSource: "HR. Abu Dawud No. 2130 & QS. Ar-Rum: 21",
    groom: {
      nickname: "Fajar",
      fullName: "Ust. Muhammad Fajar Siddiq, Lc., M.Ag.",
      parents: "Putra Pertama dari Bapak KH. Abdullah Mansur & Ibu Hj. Maryam Hasanah",
      instagram: "@fajarsiddiq.official",
      photoUrl: "",
    },
    bride: {
      nickname: "Zahra",
      fullName: "Fatimah Az-Zahra Khairunnisa, S.Pd.",
      parents: "Putri Ketiga dari Bapak H. Ahmad Fauzi & Ibu Hj. Khadijah Rahmah",
      instagram: "@zahra.khairunnisa",
      photoUrl: "",
    },
    akad: {
      title: "Akad Nikah",
      date: "2027-04-10",
      time: "08.00 - 09.30 WIB",
      venue: "Masjid Agung Al-Azhar",
      address: "Jl. Sisingamangaraja No. 1, Kebayoran Baru, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=Masjid+Agung+Al+Azhar+Jakarta",
    },
    resepsi: {
      title: "Walimatul 'Ursy",
      date: "2027-04-10",
      time: "10.30 - 13.30 WIB",
      venue: "Aula Buya Hamka Al-Azhar",
      address: "Jl. Sisingamangaraja No. 1, Kebayoran Baru, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=Aula+Buya+Hamka+Al+Azhar",
    },
    gallery: [], // Kosong secara default untuk tema Islami Tanpa Foto
    musicTrack: "preset:instrumen-islami",
    bankAccounts: [
      {
        id: "acc-fajar-1",
        bankName: "Bank Syariah Indonesia (BSI)",
        accountNumber: "7219884510",
        accountHolder: "Muhammad Fajar Siddiq",
      },
      {
        id: "acc-fajar-2",
        bankName: "GoPay / Dana",
        accountNumber: "081290887711",
        accountHolder: "Fatimah Az-Zahra",
      },
    ],
    updatedAt: "2026-12-17T08:00:00.000Z",
  },
  {
    slug: "raka-nadia",
    theme: "royal-3d-motion",
    coverPhotoUrl:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80",
    quoteText:
      "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.",
    quoteSource: "QS. Ar-Rum: 21",
    groom: {
      nickname: "Raka",
      fullName: "Raka Mahendra Putra, S.T., M.B.A.",
      parents: "Putra Pertama dari Bapak Ir. Darmawan Putra & Ibu Hj. Sofia Maharani",
      instagram: "@rakamahendra",
      photoUrl:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
    },
    bride: {
      nickname: "Nadia",
      fullName: "Nadia Kusumawardhani, S.Ars.",
      parents: "Putri Kedua dari Bapak H. Prasetyo Wibowo & Ibu Laksmi Kartika",
      instagram: "@nadiakusuma",
      photoUrl:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
    },
    akad: {
      title: "Akad Nikah",
      date: "2027-06-19",
      time: "08.00 - 10.00 WIB",
      venue: "The Langham Conservatory Hall",
      address: "District 8, SCBD Lot 28, Kebayoran Baru, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=The+Langham+Jakarta",
    },
    resepsi: {
      title: "Royal Reception",
      date: "2027-06-19",
      time: "18.30 - 21.30 WIB",
      venue: "The Grand Ballroom — The Langham Jakarta",
      address: "District 8, SCBD Lot 28, Kebayoran Baru, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=The+Langham+Jakarta",
    },
    gallery: [
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80",
    ],
    musicTrack: "preset:piano-romantis",
    bankAccounts: [
      {
        id: "acc-raka-1",
        bankName: "Bank BCA",
        accountNumber: "8290441920",
        accountHolder: "Raka Mahendra Putra",
      },
      {
        id: "acc-raka-2",
        bankName: "Bank Mandiri",
        accountNumber: "1270091827364",
        accountHolder: "Nadia Kusumawardhani",
      },
    ],
    updatedAt: "2026-12-17T08:00:00.000Z",
  },
  {
    slug: "dimas-clara",
    theme: "editorial-typo",
    coverPhotoUrl:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80",
    quoteText:
      "Dua jiwa dalam satu ketulusan, melangkah bersama merawat rumah yang teduh. Semoga kasih sayang, penghormatan, dan ketenteraman senantiasa menyertai setiap musim perjalanan kami.",
    quoteSource: "Ikatan Suci • Dimas & Clara",
    groom: {
      nickname: "Dimas",
      fullName: "Dimas Aditya Prakoso, M.B.A.",
      parents: "Putra Bungsu dari Bapak Drs. Hendro Prakoso & Ibu Ratih Wulandari",
      instagram: "@dimas.prakoso",
      photoUrl:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
    },
    bride: {
      nickname: "Clara",
      fullName: "Clara Nathania Rahardjo, B.Des.",
      parents: "Putri Pertama dari Bapak Ir. Surya Rahardjo & Ibu Melisa Wijaya",
      instagram: "@claranathania",
      photoUrl:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
    },
    akad: {
      title: "Akad Nikah",
      date: "2027-08-21",
      time: "09.00 - 10.30 WIB",
      venue: "rumaruma Architectural Pavilion",
      address: "Jl. Benda No. 20, Kemang, Cilandak Timur, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=Kemang+Jakarta+Selatan",
    },
    resepsi: {
      title: "Intimate Evening Reception",
      date: "2027-08-21",
      time: "17.30 - 20.30 WIB",
      venue: "Dia.Lo.Gue Artspace Courtyard",
      address: "Jl. Kemang Selatan Raya No. 99A, Bangka, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=Dialogue+Artspace+Kemang",
    },
    gallery: [
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=900&q=80",
    ],
    musicTrack: "preset:piano-romantis",
    bankAccounts: [
      {
        id: "acc-dimas-1",
        bankName: "Bank BCA",
        accountNumber: "5410992831",
        accountHolder: "Dimas Aditya Prakoso",
      },
      {
        id: "acc-dimas-2",
        bankName: "Bank Mandiri",
        accountNumber: "1020088172635",
        accountHolder: "Clara Nathania Rahardjo",
      },
    ],
    updatedAt: "2026-12-17T08:00:00.000Z",
  },
];

const DEMO_PRO_EXTRAS: Record<string, Pick<InvitationData, ProFields>> = {
  "andi-siti": {
    loveStoryEnabled: true,
    loveStory: [
      {
        id: "story-andi-1",
        title: "Awal Bertemu",
        date: "September 2019",
        description:
          "Kami pertama kali bertemu di sebuah pameran arsitektur di Jakarta. Siti datang sebagai relawan medis, Andi sebagai pembicara.",
      },
      {
        id: "story-andi-2",
        title: "Lamaran",
        date: "Juni 2026",
        description:
          "Di hadapan kedua keluarga besar, Andi menyampaikan niat baiknya. Hari itu menjadi awal persiapan menuju hari bahagia.",
      },
      {
        id: "story-andi-3",
        title: "Hari Bahagia",
        date: "14 Februari 2027",
        description:
          "Dengan memohon ridho-Nya, kami mengikat janji suci dan memulai perjalanan baru sebagai keluarga.",
      },
    ],
    physicalGift: {
      enabled: true,
      recipientName: "Siti Nurhaliza Putri",
      phone: "081234567890",
      address:
        "Jl. Kemang Raya No. 18, RT 04/RW 02, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
    },
  },
  "bima-ayu": {
    loveStoryEnabled: true,
    loveStory: [
      {
        id: "story-bima-1",
        title: "Awal Bertemu",
        date: "Mei 2018",
        description:
          "Berawal dari sanggar tari di Yogyakarta, Bima menabuh gamelan sementara Ayu menari Bedhaya.",
      },
      {
        id: "story-bima-2",
        title: "Lamaran (Nontoni & Peningsetan)",
        date: "Oktober 2026",
        description:
          "Prosesi adat lamaran dilaksanakan dengan khidmat, disaksikan para sesepuh kedua keluarga.",
      },
      {
        id: "story-bima-3",
        title: "Hari Bahagia",
        date: "20 Maret 2027",
        description:
          "Panggih dan ijab kabul menjadi puncak perjalanan kami, memohon restu leluhur dan doa seluruh kerabat.",
      },
    ],
    physicalGift: {
      enabled: true,
      recipientName: "Rr. Ayu Sekar Arum",
      phone: "082233445566",
      address:
        "Ndalem Kusumawardhanan, Jl. Prawirotaman No. 7, Mergangsan, Kota Yogyakarta 55153",
    },
  },
  "fajar-zahra": {
    loveStoryEnabled: true,
    loveStory: [
      {
        id: "story-fajar-1",
        title: "Ta'aruf",
        date: "Januari 2026",
        description:
          "Dipertemukan melalui perantara guru ngaji, kami berta'aruf dengan niat menyempurnakan separuh agama.",
      },
      {
        id: "story-fajar-2",
        title: "Khitbah",
        date: "Juli 2026",
        description:
          "Alhamdulillah, khitbah diterima dengan penuh keberkahan oleh keluarga besar kedua belah pihak.",
      },
      {
        id: "story-fajar-3",
        title: "Akad Nikah",
        date: "10 April 2027",
        description:
          "Bismillah, kami memohon doa agar pernikahan ini menjadi ibadah terpanjang yang diridhai Allah SWT.",
      },
    ],
    physicalGift: createDefaultPhysicalGift(),
  },
  "raka-nadia": {
    loveStoryEnabled: true,
    loveStory: [
      {
        id: "story-raka-1",
        title: "Pertemuan Pertama",
        date: "November 2021",
        description:
          "Dipertemukan dalam proyek desain interior di SCBD Jakarta. Diskusi kerja perlahan tumbuh menjadi percakapan hangat setiap sore.",
      },
      {
        id: "story-raka-2",
        title: "Pertunangan Resmi",
        date: "September 2026",
        description:
          "Kedua keluarga bersatu dalam acara lamaran penuh haru, mengukuhkan langkah kami menuju ikatan pernikahan.",
      },
      {
        id: "story-raka-3",
        title: "Janji Suci",
        date: "19 Juni 2027",
        description:
          "Dengan penuh rasa syukur dan doa kedua orang tua, kami menyambut babak baru sebagai suami istri.",
      },
    ],
    physicalGift: {
      enabled: true,
      recipientName: "Nadia Kusumawardhani",
      phone: "081388990011",
      address:
        "Jl. Senopati Dalam No. 14, Kebayoran Baru, Jakarta Selatan 12190",
    },
  },
  "dimas-clara": {
    loveStoryEnabled: true,
    loveStory: [
      {
        id: "story-dimas-1",
        title: "Bab I — Galeri Kemang",
        date: "April 2022",
        description:
          "Sepasang orang asing yang kebetulan berdiri di depan karya instalasi yang sama, lalu berbagi cerita tentang kopi dan buku desain.",
      },
      {
        id: "story-dimas-2",
        title: "Bab II — Restu Keluarga",
        date: "Desember 2026",
        description:
          "Dalam jamuan makan malam hangat bersama kedua orang tua, niat baik diutarakan dan disambut penuh kebahagiaan.",
      },
      {
        id: "story-dimas-3",
        title: "Bab III — Hari Bahagia",
        date: "21 Agustus 2027",
        description:
          "Sebuah perayaan intim untuk mengikat janji seumur hidup di hadapan keluarga dan sahabat terdekat.",
      },
    ],
    physicalGift: {
      enabled: true,
      recipientName: "Clara Nathania Rahardjo",
      phone: "081277665544",
      address:
        "Jl. Cipete Raya No. 31B, Cilandak, Jakarta Selatan 12410",
    },
  },
};

/**
 * 3 Data Demo Bawaan (lengkap dengan data fitur Pro)
 */
export const DEMO_INVITATIONS: InvitationData[] = BASE_DEMO_INVITATIONS.map(
  (base) =>
    normalizeInvitation({
      ...base,
      ...(DEMO_PRO_EXTRAS[base.slug] || {}),
      isPublished: true,
    })
);

const DEMO_RSVPS: RsvpMessage[] = [
  {
    id: "rsvp-demo-1",
    invitationSlug: "andi-siti",
    guestName: "Rizky & Keluarga",
    attendance: "hadir",
    pax: 2,
    message:
      "Selamat menempuh hidup baru Andi & Siti! Semoga menjadi keluarga sakinah, mawaddah, warahmah sampai menua bersama.",
    createdAt: "2026-12-16T14:20:00.000Z",
  },
  {
    id: "rsvp-demo-2",
    invitationSlug: "andi-siti",
    guestName: "dr. Nadia Kusuma",
    attendance: "hadir",
    pax: 1,
    message:
      "Happy wedding Dokter Siti dan Mas Andi! Lancar terus sampai hari H yaa, insyaAllah hadir.",
    createdAt: "2026-12-16T19:05:00.000Z",
  },
  {
    id: "rsvp-demo-3",
    invitationSlug: "bima-ayu",
    guestName: "Keluarga Besar Trah Suryodiningrat",
    attendance: "hadir",
    pax: 4,
    message:
      "Nderek mangayubagya atas pernikahan Ananda Bima & Ayu. Mugi dados keluarga ingkang tansah pinaringan berkah lan karaharjan.",
    createdAt: "2026-12-16T11:10:00.000Z",
  },
  {
    id: "rsvp-demo-4",
    invitationSlug: "bima-ayu",
    guestName: "Bagas Prasetyo",
    attendance: "tidak_hadir",
    pax: 1,
    message:
      "Selamat Mas Bima & Mbak Ayu! Mohon maaf belum bisa hadir ke Jogja karena dinas luar kota, doa terbaik kami menyertai.",
    createdAt: "2026-12-16T16:45:00.000Z",
  },
  {
    id: "rsvp-demo-5",
    invitationSlug: "fajar-zahra",
    guestName: "Ust. Salman Al-Farisi",
    attendance: "hadir",
    pax: 2,
    message:
      "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fii khair. InsyaAllah kami hadir di Masjid Agung Al-Azhar.",
    createdAt: "2026-12-16T09:30:00.000Z",
  },
  {
    id: "rsvp-demo-6",
    invitationSlug: "fajar-zahra",
    guestName: "Aisyah Humaira",
    attendance: "hadir",
    pax: 1,
    message:
      "MasyaAllah tabarakallah Ukhti Zahra & Ust. Fajar, semoga Allah senantiasa melimpahkan sakinah dan keberkahan di rumah tangga kalian.",
    createdAt: "2026-12-16T20:15:00.000Z",
  },
  {
    id: "rsvp-demo-7",
    invitationSlug: "andi-siti",
    guestName: "Fikri Ramadhan",
    attendance: "ragu",
    pax: 1,
    message:
      "Selamat ya Andi & Siti! Masih menyesuaikan jadwal, semoga bisa hadir. Bahagia selalu!",
    createdAt: "2026-12-16T21:40:00.000Z",
  },
  {
    id: "rsvp-demo-8",
    invitationSlug: "raka-nadia",
    guestName: "Arif Wicaksono & Istri",
    attendance: "hadir",
    pax: 2,
    message:
      "Selamat berbahagia Raka & Nadia! Undangannya mewah banget, insyaAllah kami hadir di The Langham. Lancar sampai hari H!",
    createdAt: "2026-12-16T18:20:00.000Z",
  },
  {
    id: "rsvp-demo-9",
    invitationSlug: "raka-nadia",
    guestName: "Salsa Maharani",
    attendance: "hadir",
    pax: 1,
    message:
      "MasyaAllah akhirnya berlabuh juga pasangan arsitek favorit! Semoga sakinah mawaddah warahmah selalu.",
    createdAt: "2026-12-16T20:50:00.000Z",
  },
  {
    id: "rsvp-demo-10",
    invitationSlug: "dimas-clara",
    guestName: "Kevin & Michelle",
    attendance: "hadir",
    pax: 2,
    message:
      "Warmest congratulations Dimas & Clara! Desain undangannya clean dan artsy sekali, see you at Kemang!",
    createdAt: "2026-12-16T17:15:00.000Z",
  },
  {
    id: "rsvp-demo-11",
    invitationSlug: "dimas-clara",
    guestName: "Rania Putri",
    attendance: "hadir",
    pax: 1,
    message:
      "Selamat menempuh hidup baru Clara & Dimas! Semoga selalu hangat, teduh, dan saling melengkapi selamanya.",
    createdAt: "2026-12-16T21:10:00.000Z",
  },
];

const isBrowser = () => typeof window !== "undefined";

function readStoredInvitations(): InvitationData[] {
  if (!isBrowser()) return DEMO_INVITATIONS;
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEYS.INVITATIONS) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEYS.INVITATIONS);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEYS.INVITATIONS,
        JSON.stringify(DEMO_INVITATIONS)
      );
      return DEMO_INVITATIONS;
    }
    const legacyNonWeddingSlugs = new Set([
      "arkan-khitan",
      "nadia-aqiqah",
      "kenzo-birthday",
      "alesha-milad",
    ]);
    const rawParsed = JSON.parse(raw) as InvitationData[];
    const filteredRaw = rawParsed.filter(
      (item) => !legacyNonWeddingSlugs.has(item.slug)
    );
    const parsed = filteredRaw.map((item) =>
      // Data demo yang tersimpan sebelum fitur Pro ada -> lengkapi dengan contoh Pro
      normalizeInvitation(
        item.loveStory === undefined && DEMO_PRO_EXTRAS[item.slug]
          ? { ...item, ...DEMO_PRO_EXTRAS[item.slug] }
          : item
      )
    );
    // Pastikan 3 demo utama selalu tersedia jika belum pernah diedit
    const existingSlugs = new Set(parsed.map((item) => item.slug));
    let changed = filteredRaw.length !== rawParsed.length;
    const merged = [...parsed];
    for (const demo of DEMO_INVITATIONS) {
      if (!existingSlugs.has(demo.slug)) {
        merged.push(demo);
        changed = true;
      }
    }
    if (changed) {
      window.localStorage.setItem(
        STORAGE_KEYS.INVITATIONS,
        JSON.stringify(merged)
      );
    }
    return merged;
  } catch {
    return DEMO_INVITATIONS;
  }
}

function readStoredRsvps(): RsvpMessage[] {
  if (!isBrowser()) return DEMO_RSVPS;
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEYS.RSVPS) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEYS.RSVPS);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEYS.RSVPS,
        JSON.stringify(DEMO_RSVPS)
      );
      return DEMO_RSVPS;
    }
    const parsed = JSON.parse(raw) as RsvpMessage[];
    const existingIds = new Set(parsed.map((item) => item.id));
    let changed = false;
    const merged = [...parsed];
    for (const demoRsvp of DEMO_RSVPS) {
      if (!existingIds.has(demoRsvp.id)) {
        merged.push(demoRsvp);
        changed = true;
      }
    }
    if (changed) {
      window.localStorage.setItem(STORAGE_KEYS.RSVPS, JSON.stringify(merged));
    }
    return merged;
  } catch {
    return DEMO_RSVPS;
  }
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-\s]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function createBlankInvitation(
  theme: ThemeType = "minimalis"
): InvitationData {
  const isIslami = theme === "islami";
  const isKlasik = theme === "klasik";

  return {
    slug: `raka-dina-${Math.floor(100 + Math.random() * 900)}`,
    theme,
    coverPhotoUrl: isIslami
      ? ""
      : "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
    quoteText:
      "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.",
    quoteSource: "QS. Ar-Rum: 21",
    groom: {
      nickname: "Raka",
      fullName: "Raka Aditya Pratama, S.Kom.",
      parents: "Putra Pertama dari Bapak H. Surya Darma & Ibu Hj. Indah Permata",
      instagram: "@raka.aditya",
      photoUrl: isIslami
        ? ""
        : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
    },
    bride: {
      nickname: "Dina",
      fullName: "Dina Aulia Rahmawati, S.E.",
      parents: "Putri Kedua dari Bapak Drs. Lukman Hakim & Ibu Sri Wahyuni",
      instagram: "@dina.aulia",
      photoUrl: isIslami
        ? ""
        : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
    },
    akad: {
      title: "Akad Nikah",
      date: "2027-05-15",
      time: "08.00 - 10.00 WIB",
      venue: isIslami
        ? "Masjid Raya Bintaro Jaya"
        : isKlasik
        ? "Pendopo Ndalem Ageng"
        : "The Glasshouse Venue",
      address: "Jl. Boulevard Bintaro Jaya Sektor 7, Tangerang Selatan",
      mapsUrl: "https://maps.google.com/?q=Bintaro+Jaya",
    },
    resepsi: {
      title: isIslami ? "Walimatul 'Ursy" : "Resepsi Pernikahan",
      date: "2027-05-15",
      time: "11.00 - 14.00 WIB",
      venue: isIslami
        ? "Grand Ballroom Syariah Hall"
        : isKlasik
        ? "Sasana Krida Budaya"
        : "Emerald Garden Ballroom",
      address: "Jl. Boulevard Bintaro Jaya Sektor 7, Tangerang Selatan",
      mapsUrl: "https://maps.google.com/?q=Bintaro+Jaya",
    },
    gallery: isIslami
      ? []
      : [
          "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80",
        ],
    musicTrack: isIslami
      ? "preset:instrumen-islami"
      : isKlasik
      ? "preset:gending-jawa"
      : "preset:piano-romantis",
    bankAccounts: [
      {
        id: `acc-${Date.now()}`,
        bankName: isIslami ? "Bank Syariah Indonesia (BSI)" : "Bank BCA",
        accountNumber: "7123456789",
        accountHolder: "Raka Aditya Pratama",
      },
    ],
    updatedAt: new Date().toISOString(),
    loveStoryEnabled: true,
    loveStory: createDefaultLoveStory(),
    physicalGift: createDefaultPhysicalGift(),
    isPublished: false,
  };
}

/**
 * Kompres file gambar ke Base64 ringan agar aman disimpan di localStorage
 * pada Fase 1 dan siap di-upload ke Supabase Storage pada Fase 2.
 */
export async function fileToCompressedBase64(
  file: File,
  maxWidth = 900,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
    reader.onload = () => {
      const result = reader.result as string;
      const img = new window.Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

async function compressImageToBlob(
  file: File,
  maxWidth = 1080,
  quality = 0.8
): Promise<Blob | null> {
  if (typeof window === "undefined") return null;
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve(null);
    reader.onload = () => {
      const result = reader.result as string;
      const img = new window.Image();
      img.onerror = () => resolve(null);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

interface SupabaseInvitationRow {
  id: string;
  slug: string;
  category: string;
  theme: ThemeType;
  title: string;
  content: InvitationData;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

function mapSupabaseRowToInvitation(row: SupabaseInvitationRow): InvitationData {
  return normalizeInvitation({
    ...(row.content || ({} as InvitationData)),
    id: row.id,
    slug: row.slug,
    theme: (row.theme || row.content?.theme || "minimalis") as ThemeType,
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.content?.updatedAt || new Date().toISOString(),
  });
}

function buildInvitationTitle(inv: InvitationData): string {
  const groom = inv.groom?.nickname?.trim() || "Mempelai Pria";
  const bride = inv.bride?.nickname?.trim() || "Mempelai Wanita";
  return `${groom} & ${bride}`;
}

/**
 * Service Utama (Supabase DB + Storage `invitation-media` + fallback localStorage)
 */
export const invitationService = {
  async getAllInvitations(): Promise<InvitationData[]> {
    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data, error } = await sb
          .from("invitations")
          .select("*")
          .order("updated_at", { ascending: false });
        if (!error && Array.isArray(data)) {
          const mapped = (data as SupabaseInvitationRow[]).map(
            mapSupabaseRowToInvitation
          );
          const dbSlugs = new Set(mapped.map((m) => m.slug));
          const withDemos = [
            ...mapped,
            ...DEMO_INVITATIONS.filter((d) => !dbSlugs.has(d.slug)),
          ];
          return withDemos;
        }
      } catch {
        // Fallback ke localStorage
      }
    }

    const list = readStoredInvitations();
    return [...list];
  },

  async getInvitationBySlug(slug: string): Promise<InvitationData | null> {
    const clean = sanitizeSlug(slug);
    if (!clean) return null;

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data, error } = await sb
          .from("invitations")
          .select("*")
          .eq("slug", clean)
          .maybeSingle();
        if (!error && data) {
          return mapSupabaseRowToInvitation(data as SupabaseInvitationRow);
        }
      } catch {
        // Fallback ke demo / localStorage
      }
    }

    const list = readStoredInvitations();
    const found = list.find((item) => item.slug === clean);
    if (found) return { ...found };

    const demoFallback = DEMO_INVITATIONS.find((d) => d.slug === clean);
    return demoFallback ? { ...demoFallback } : null;
  },

  /**
   * Kompres gambar di sisi browser (maks 1280px, WebP/JPEG ~0.78, < 300 KB)
   * lalu upload ke Supabase Storage bucket `invitation-media` jika aktif,
   * atau fallback ke Data URL terkompresi jika mode lokal/offline.
   */
  async uploadMedia(file: File, folder = "uploads"): Promise<string> {
    const compressed = await compressImageInBrowser(file, {
      maxWidth: 1280,
      quality: 0.78,
      maxTargetBytes: 300 * 1024,
    });

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const cleanFolder = sanitizeSlug(folder) || "uploads";
        const fileName = `${cleanFolder}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${compressed.extension}`;

        const { error: uploadError } = await sb.storage
          .from("invitation-media")
          .upload(fileName, compressed.blob, {
            contentType: compressed.mimeType,
            upsert: false,
          });

        if (!uploadError) {
          const { data: urlData } = sb.storage
            .from("invitation-media")
            .getPublicUrl(fileName);
          if (urlData?.publicUrl) {
            return urlData.publicUrl;
          }
        }
      } catch {
        // Fallback ke Data URL terkompresi di bawah
      }
    }

    return compressed.dataUrl;
  },

  /**
   * Simpan undangan baru (status awal `isPublished: false` / Mode Preview)
   * atau update undangan yang sudah ada.
   */
  async saveInvitation(
    invitation: InvitationData,
    previousSlug?: string
  ): Promise<InvitationData> {
    const cleanSlug = sanitizeSlug(invitation.slug);
    if (!cleanSlug) {
      throw new Error("Link undangan (slug) tidak boleh kosong.");
    }

    const sb = getSupabaseClient();
    if (sb) {
      // Cek konflik jika mengganti slug
      if (previousSlug && previousSlug !== cleanSlug) {
        const { data: conflict } = await sb
          .from("invitations")
          .select("id")
          .eq("slug", cleanSlug)
          .maybeSingle();
        if (conflict) {
          throw new Error(
            `Link "/u/${cleanSlug}" sudah dipakai undangan lain. Silakan pilih slug lain.`
          );
        }
      }

      const lookupSlug = previousSlug || cleanSlug;
      const { data: existingRow } = await sb
        .from("invitations")
        .select("id, is_published")
        .eq("slug", lookupSlug)
        .maybeSingle();

      // Undangan baru selalu dimulai dari Mode Preview (is_published = false)
      const nextPublished = existingRow
        ? Boolean((existingRow as { is_published: boolean }).is_published)
        : false;

      const updatedRecord: InvitationData = normalizeInvitation({
        ...invitation,
        slug: cleanSlug,
        isPublished: nextPublished,
        updatedAt: new Date().toISOString(),
      });

      const payload = {
        slug: cleanSlug,
        category: "pernikahan",
        theme: updatedRecord.theme,
        title: buildInvitationTitle(updatedRecord),
        content: updatedRecord,
        is_published: nextPublished,
        updated_at: updatedRecord.updatedAt,
      };

      if (existingRow) {
        const { data: updatedRow, error } = await sb
          .from("invitations")
          .update(payload)
          .eq("id", (existingRow as { id: string }).id)
          .select("*")
          .single();
        if (error) {
          throw new Error(error.message || "Gagal memperbarui undangan di Supabase.");
        }
        if (previousSlug && previousSlug !== cleanSlug) {
          await sb
            .from("rsvps")
            .update({ invitation_slug: cleanSlug })
            .eq("invitation_slug", previousSlug);
        }
        return mapSupabaseRowToInvitation(updatedRow as SupabaseInvitationRow);
      } else {
        const { data: insertedRow, error } = await sb
          .from("invitations")
          .insert(payload)
          .select("*")
          .single();
        if (error) {
          throw new Error(error.message || "Gagal menyimpan undangan ke Supabase.");
        }
        return mapSupabaseRowToInvitation(insertedRow as SupabaseInvitationRow);
      }
    }

    // ---- Fallback localStorage ----
    const list = readStoredInvitations();

    if (previousSlug && previousSlug !== cleanSlug) {
      const conflict = list.some((item) => item.slug === cleanSlug);
      if (conflict) {
        throw new Error(
          `Link "/u/${cleanSlug}" sudah dipakai undangan lain. Silakan pilih slug lain.`
        );
      }
    }

    const targetLookup = previousSlug || cleanSlug;
    const existingIndex = list.findIndex((item) => item.slug === targetLookup);
    const sameSlugIdx = list.findIndex((item) => item.slug === cleanSlug);
    const existingItem =
      existingIndex >= 0
        ? list[existingIndex]
        : sameSlugIdx >= 0
        ? list[sameSlugIdx]
        : null;

    const updatedRecord: InvitationData = normalizeInvitation({
      ...invitation,
      slug: cleanSlug,
      isPublished: existingItem ? Boolean(existingItem.isPublished) : false,
      updatedAt: new Date().toISOString(),
    });

    const nextList = [...list];
    if (existingIndex >= 0) {
      nextList[existingIndex] = updatedRecord;
    } else if (sameSlugIdx >= 0) {
      nextList[sameSlugIdx] = updatedRecord;
    } else {
      nextList.push(updatedRecord);
    }

    if (isBrowser()) {
      window.localStorage.setItem(
        STORAGE_KEYS.INVITATIONS,
        JSON.stringify(nextList)
      );

      if (previousSlug && previousSlug !== cleanSlug) {
        const rsvps = readStoredRsvps().map((r) =>
          r.invitationSlug === previousSlug
            ? { ...r, invitationSlug: cleanSlug }
            : r
        );
        window.localStorage.setItem(STORAGE_KEYS.RSVPS, JSON.stringify(rsvps));

        const oldGuests = window.localStorage.getItem(
          STORAGE_KEYS.WA_GUESTS_PREFIX + previousSlug
        );
        if (oldGuests) {
          window.localStorage.setItem(
            STORAGE_KEYS.WA_GUESTS_PREFIX + cleanSlug,
            oldGuests
          );
          window.localStorage.removeItem(
            STORAGE_KEYS.WA_GUESTS_PREFIX + previousSlug
          );
        }
      }
    }

    return updatedRecord;
  },

  async getRsvpsBySlug(slug: string): Promise<RsvpMessage[]> {
    const clean = sanitizeSlug(slug);
    if (!clean) return [];

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data, error } = await sb
          .from("rsvps")
          .select("*")
          .eq("invitation_slug", clean)
          .order("created_at", { ascending: false });
        if (!error && Array.isArray(data)) {
          return data.map((row) => ({
            id: String(row.id),
            invitationSlug: String(row.invitation_slug),
            guestName: String(row.guest_name),
            attendance: (row.attendance || "hadir") as AttendanceStatus,
            pax: Number(row.pax) || 1,
            message: String(row.message),
            createdAt: String(row.created_at),
          }));
        }
      } catch {
        // Fallback ke localStorage
      }
    }

    const all = readStoredRsvps();
    return all
      .filter((item) => item.invitationSlug === clean)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  },

  async addRsvp(
    slug: string,
    payload: {
      guestName: string;
      attendance: AttendanceStatus;
      pax: number;
      message: string;
    }
  ): Promise<RsvpMessage> {
    const cleanSlug = sanitizeSlug(slug);
    const guestName = payload.guestName.trim() || "Tamu Undangan";
    const pax = Math.max(1, Number(payload.pax) || 1);
    const message = payload.message.trim();

    const sb = getSupabaseClient();
    if (sb) {
      const { data, error } = await sb
        .from("rsvps")
        .insert({
          invitation_slug: cleanSlug,
          guest_name: guestName,
          attendance: payload.attendance,
          pax,
          message,
        })
        .select("*")
        .single();
      if (!error && data) {
        return {
          id: String(data.id),
          invitationSlug: String(data.invitation_slug),
          guestName: String(data.guest_name),
          attendance: (data.attendance || "hadir") as AttendanceStatus,
          pax: Number(data.pax) || 1,
          message: String(data.message),
          createdAt: String(data.created_at),
        };
      }
    }

    const all = readStoredRsvps();
    const newEntry: RsvpMessage = {
      id: `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      invitationSlug: cleanSlug,
      guestName,
      attendance: payload.attendance,
      pax,
      message,
      createdAt: new Date().toISOString(),
    };

    const next = [newEntry, ...all];
    if (isBrowser()) {
      window.localStorage.setItem(STORAGE_KEYS.RSVPS, JSON.stringify(next));
    }
    return newEntry;
  },

  async deleteRsvp(id: string): Promise<void> {
    const sb = getSupabaseClient();
    if (sb) {
      const { error } = await sb.from("rsvps").delete().eq("id", id);
      if (!error) return;
    }

    const next = readStoredRsvps().filter((item) => item.id !== id);
    if (isBrowser()) {
      window.localStorage.setItem(STORAGE_KEYS.RSVPS, JSON.stringify(next));
    }
  },

  async getWaGuests(slug: string): Promise<WaGuestEntry[]> {
    if (!isBrowser()) return [];
    try {
      const raw = window.localStorage.getItem(
        STORAGE_KEYS.WA_GUESTS_PREFIX + sanitizeSlug(slug)
      );
      if (!raw) return [];
      return JSON.parse(raw) as WaGuestEntry[];
    } catch {
      return [];
    }
  },

  async saveWaGuests(slug: string, guests: WaGuestEntry[]): Promise<void> {
    if (!isBrowser()) return;
    window.localStorage.setItem(
      STORAGE_KEYS.WA_GUESTS_PREFIX + sanitizeSlug(slug),
      JSON.stringify(guests)
    );
  },
};
