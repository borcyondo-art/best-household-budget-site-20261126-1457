/* Data awal Keluarga Rahmawati, November 2026. Semua angka dalam Rupiah. */
"use strict";

const DEFAULT_STATE = {
  household: "Keluarga Rahmawati",
  period: "November 2026",
  city: "Jakarta Selatan",
  members: "Budi, Sari & Nara (9 tahun)",
  budgets: [
    { id: "makanan", label: "Makanan & Belanja", limit: 3600000, color: "#14635d" },
    { id: "rumah", label: "Rumah & Utilitas", limit: 1450000, color: "#2e7d5b" },
    { id: "transport", label: "Transportasi", limit: 1200000, color: "#e8a33d" },
    { id: "pendidikan", label: "Pendidikan Anak", limit: 1800000, color: "#5b7fa6" },
    { id: "kesehatan", label: "Kesehatan", limit: 600000, color: "#b5654d" },
    { id: "hiburan", label: "Hiburan & Langganan", limit: 450000, color: "#8a6fb8" },
    { id: "pakaian", label: "Pakaian & Perawatan", limit: 500000, color: "#c17a3a" },
    { id: "lainnya", label: "Lainnya", limit: 400000, color: "#7a8a7d" }
  ],
  transactions: [
    { id: "t01", date: "2026-11-01", kind: "in", category: "Pemasukan", note: "Gaji Budi — staf gudang", amount: 9500000 },
    { id: "t02", date: "2026-11-01", kind: "out", category: "makanan", note: "Belanja mingguan Pasar Minggu", amount: 685000 },
    { id: "t03", date: "2026-11-02", kind: "out", category: "rumah", note: "Token listrik PLN", amount: 412000 },
    { id: "t04", date: "2026-11-03", kind: "out", category: "transport", note: "Bensin dan tol", amount: 180000 },
    { id: "t05", date: "2026-11-04", kind: "out", category: "pendidikan", note: "SPP sekolah Nara", amount: 900000 },
    { id: "t06", date: "2026-11-05", kind: "in", category: "Pemasukan", note: "Honor freelance desain Sari", amount: 3200000 },
    { id: "t07", date: "2026-11-06", kind: "out", category: "makanan", note: "Belanja sayur dan lauk", amount: 420000 },
    { id: "t08", date: "2026-11-07", kind: "out", category: "rumah", note: "Air PAM", amount: 185000 },
    { id: "t09", date: "2026-11-08", kind: "out", category: "hiburan", note: "Langganan streaming keluarga", amount: 149000 },
    { id: "t10", date: "2026-11-10", kind: "in", category: "Pemasukan", note: "Jualan kue Sari — pesanan tetangga", amount: 850000 },
    { id: "t11", date: "2026-11-10", kind: "out", category: "makanan", note: "Belanja bulanan beras dan minyak", amount: 512000 },
    { id: "t12", date: "2026-11-12", kind: "out", category: "kesehatan", note: "Periksa dokter gigi Nara", amount: 275000 },
    { id: "t13", date: "2026-11-13", kind: "out", category: "transport", note: "Ojek online dan parkir", amount: 220000 },
    { id: "t14", date: "2026-11-14", kind: "out", category: "pendidikan", note: "Buku latihan dan alat tulis", amount: 350000 },
    { id: "t15", date: "2026-11-15", kind: "out", category: "makanan", note: "Makan bersama keluarga", amount: 348000 },
    { id: "t16", date: "2026-11-16", kind: "out", category: "rumah", note: "Internet rumah", amount: 275000 },
    { id: "t17", date: "2026-11-18", kind: "out", category: "kesehatan", note: "Obat dan vitamin", amount: 185000 },
    { id: "t18", date: "2026-11-19", kind: "out", category: "transport", note: "Servis motor ringan", amount: 150000 },
    { id: "t19", date: "2026-11-20", kind: "out", category: "pakaian", note: "Seragam dan sepatu Nara", amount: 520000 },
    { id: "t20", date: "2026-11-21", kind: "out", category: "makanan", note: "Belanja mingguan dan buah", amount: 640000 },
    { id: "t21", date: "2026-11-22", kind: "out", category: "pendidikan", note: "Les berhitung Nara", amount: 200000 },
    { id: "t22", date: "2026-11-23", kind: "out", category: "hiburan", note: "Nonton bioskop keluarga", amount: 180000 },
    { id: "t23", date: "2026-11-24", kind: "out", category: "rumah", note: "Iuran RT dan keamanan", amount: 150000 },
    { id: "t24", date: "2026-11-24", kind: "out", category: "lainnya", note: "Hadiah ulang tahun tetangga", amount: 125000 },
    { id: "t25", date: "2026-11-25", kind: "out", category: "makanan", note: "Belanja dapur dan susu", amount: 296000 },
    { id: "t26", date: "2026-11-25", kind: "out", category: "kesehatan", note: "Vitamin dan masker", amount: 240000 },
    { id: "t27", date: "2026-11-25", kind: "out", category: "transport", note: "Bensin motor", amount: 95000 },
    { id: "t28", date: "2026-11-26", kind: "out", category: "lainnya", note: "Pulsa dan paket data", amount: 85000 }
  ],
  goals: [
    { id: "g1", name: "Dana darurat", detail: "6 bulan biaya hidup, di rekening terpisah", target: 12000000, saved: 7350000 },
    { id: "g2", name: "Liburan ke Yogyakarta", detail: "Kereta, hotel 3 malam, dan wisata untuk bertiga", target: 4500000, saved: 2150000 },
    { id: "g3", name: "Laptop belajar Nara", detail: "Untuk tugas sekolah dan les daring", target: 5200000, saved: 1800000 }
  ],
  bills: [
    { id: "b1", name: "Iuran RT & keamanan", amount: 150000, due: "2026-12-05", paid: true },
    { id: "b2", name: "Air PAM", amount: 185000, due: "2026-12-08", paid: false },
    { id: "b3", name: "Internet rumah", amount: 275000, due: "2026-12-10", paid: false },
    { id: "b4", name: "SPP sekolah Nara (Desember)", amount: 900000, due: "2026-12-10", paid: false },
    { id: "b5", name: "Asuransi kesehatan keluarga", amount: 350000, due: "2026-12-15", paid: false }
  ],
  monthly: [
    { month: "Jun", income: 12800000, spent: 7150000 },
    { month: "Jul", income: 13100000, spent: 7480000 },
    { month: "Agu", income: 13550000, spent: 7920000 },
    { month: "Sep", income: 12900000, spent: 7340000 },
    { month: "Okt", income: 13550000, spent: 7610000 }
  ]
};

function cloneDefaultState() {
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}
