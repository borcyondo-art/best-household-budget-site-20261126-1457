/* Tampilan tiap bagian: HTML yang dirender dari state, tanpa efek samping. */
"use strict";

function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function dashboardHtml(state) {
  var income = totalIncome(state), spent = totalSpent(state), left = income - spent;
  var rows = categoryRows(state);
  var over = rows.filter(function (r) { return r.over; });
  var months = state.monthly.concat([{ month: "Nov", income: income, spent: spent }]);
  var top = rows.slice().sort(function (a, b) { return b.spent - a.spent; }).slice(0, 3);
  var goalCards = state.goals.map(function (g) {
    var pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
    return '<article class="mini-card"><h3>' + escapeHtml(g.name) + "</h3>" + progressBar(pct, "#14635d") +
      "<p>" + formatRupiah(g.saved) + " dari " + formatRupiah(g.target) + " · " + pct + "%</p></article>";
  }).join("");
  var billPreview = state.bills.slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; }).slice(0, 3).map(function (b) {
    return "<li><span>" + escapeHtml(b.name) + " — " + formatRupiah(b.amount) + "</span><span>" +
      (b.paid ? "Lunas ✓" : "Jatuh tempo " + formatDateLong(b.due)) + "</span></li>";
  }).join("");
  var overNote = over.length
    ? "<p class=\"alert\">⚠ " + over.map(function (r) { return escapeHtml(r.label); }).join(", ") +
      " sudah melewati anggaran. Lihat halaman Anggaran untuk menyesuaikannya.</p>"
    : "<p class=\"ok-note\">✓ Semua kategori masih dalam anggaran bulan ini.</p>";
  var topList = top.map(function (r) {
    return "<li><span>" + escapeHtml(r.label) + "</span><strong>" + formatRupiah(r.spent) + "</strong></li>";
  }).join("");
  return '<div class="kpi-grid">' +    '<article class="kpi kpi-income"><p class="kpi-label">Pemasukan</p><p class="kpi-value">' + formatRupiah(income) + "</p><p class=\"kpi-sub\">3 sumber · November 2026</p></article>" +
    '<article class="kpi kpi-spent"><p class="kpi-label">Pengeluaran</p><p class="kpi-value">' + formatRupiah(spent) + "</p><p class=\"kpi-sub\">" + state.transactions.filter(function (t) { return t.kind === "out"; }).length + " transaksi tercatat</p></article>" +
    '<article class="kpi kpi-left"><p class="kpi-label">Sisa uang</p><p class="kpi-value">' + formatRupiah(left) + "</p><p class=\"kpi-sub\">Dari pemasukan dikurangi pengeluaran</p></article>" +
    '<article class="kpi kpi-save"><p class="kpi-label">Tabungan terkumpul</p><p class="kpi-value">' + formatRupiah(savingsTotal(state)) + "</p><p class=\"kpi-sub\">" + state.goals.length + " tujuan tabungan</p></article></div>" +
    overNote +
    '<div class="two-col"><section class="panel"><h2>Pengeluaran per kategori</h2>' + donutChart(rows, 196) +
    '<ul class="legend">' + rows.map(function (r) {
      return '<li><span class="dot" style="background:' + r.color + '"></span>' + escapeHtml(r.label) + " <strong>" + formatShortRupiah(r.spent) + "</strong></li>";
    }).join("") + "</ul></section>" +
    '<section class="panel"><h2>6 bulan terakhir</h2><p class="hint">Hijau: pemasukan · Kuning: pengeluaran</p>' +
    monthlyBarChart(months, 520, 205) +
    '<p class="hint">November dihitung dari transaksi yang tercatat di halaman Transaksi.</p></section></div>' +
    '<div class="two-col"><section class="panel"><h2>3 pengeluaran terbesar</h2><ul class="rank-list">' + topList + "</ul>" +
    '<p class="hint">Makanan &amp; Belanja biasanya paling besar — wajar untuk keluarga bertiga. Cek Anggaran bila ingin menekan.</p></section>' +
    '<section class="panel"><h2>Tagihan terdekat</h2><ul class="rank-list">' + billPreview + '</ul><p><a class="text-link" href="#/tagihan">Lihat semua tagihan →</a></p></section></div>' +
    '<section class="panel"><h2>Tujuan tabungan</h2><div class="goal-grid">' + goalCards + '</div><p><a class="text-link" href="#/tujuan">Kelola tujuan &amp; tambah setoran →</a></p></section>' +
    '<section class="panel tips"><h2>Cara keluarga ini menjaga anggaran</h2><ul><li>Belanja mingguan dicatat di hari yang sama, sebelum struk hilang.</li><li>Uang jajan Nara masuk kategori Lainnya, dibatasi Rp400.000 sebulan.</li><li>Setiap ada pemasukan freelance, 20% langsung dipindah ke dana darurat.</li></ul></section>';
}

function transactionRowHtml(t, state) {
  var cat = t.kind === "in" ? "Pemasukan" : budgetLabel(state, t.category);
  var sign = t.kind === "in" ? "+" : "−";
  var cls = t.kind === "in" ? "amount-in" : "amount-out";
  return '<li class="tx-row"><div class="tx-main"><strong>' + escapeHtml(t.note) + "</strong>" +
    '<span class="tx-meta">' + formatDateLong(t.date) + " · " + escapeHtml(cat) + "</span></div>" +
    '<span class="' + cls + '">' + sign + " " + formatRupiah(t.amount) + "</span>" +
    '<button type="button" class="btn-small" data-delete-tx="' + escapeHtml(t.id) + '">Hapus</button></li>';
}

function transactionListHtml(state, filter) {
  var list = state.transactions.slice().sort(function (a, b) { return b.date < a.date ? -1 : b.date > a.date ? 1 : 0; });
  if (filter.category && filter.category !== "semua") {
    list = list.filter(function (t) {
      return filter.category === "Pemasukan" ? t.kind === "in" : t.category === filter.category;
    });
  }
  if (filter.kind && filter.kind !== "semua") list = list.filter(function (t) { return t.kind === filter.kind; });
  if (filter.query) {
    var q = filter.query.toLowerCase();
    list = list.filter(function (t) { return t.note.toLowerCase().includes(q); });
  }
  if (!list.length) return '<p class="empty">Tidak ada transaksi yang cocok. Ubah filter atau tambah transaksi baru di atas.</p>';
  return '<ul class="tx-list">' + list.map(function (t) { return transactionRowHtml(t, state); }).join("") + "</ul>";
}

function budgetRowsHtml(state) {
  return categoryRows(state).map(function (r) {
    var warn = r.over
      ? '<p class="warn">Melebihi anggaran ' + formatRupiah(-r.remaining) + ". Kurangi belanja kategori ini atau naikkan anggarannya di bawah.</p>"
      : "<p>Sisa " + formatRupiah(r.remaining) + " dari anggaran " + formatRupiah(r.limit) + ".</p>";
    return '<article class="budget-card"><div class="budget-head"><h3>' + escapeHtml(r.label) + "</h3>" +
      '<strong>' + formatRupiah(r.spent) + " / " + formatRupiah(r.limit) + "</strong></div>" +
      progressBar(r.percent, r.over ? "#c94f3d" : r.color) +
      "<p>" + r.percent + "% terpakai</p>" + warn + "</article>";
  }).join("");
}

function budgetEditHtml(state) {
  return state.budgets.map(function (b) {
    return '<label class="edit-row"><span>' + escapeHtml(b.label) + "</span>" +
      '<span class="money-input"><span>Rp</span><input type="number" min="0" name="budget-' + b.id + '" value="' + b.limit + '"></span></label>';
  }).join("");
}

function goalCardsHtml(state) {
  return state.goals.map(function (g) {
    var pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
    var left = Math.max(0, g.target - g.saved);
    return '<article class="goal-card"><h3>' + escapeHtml(g.name) + "</h3><p>" + escapeHtml(g.detail) + "</p>" +
      progressBar(pct, "#14635d") +
      "<p><strong>" + formatRupiah(g.saved) + "</strong> dari " + formatRupiah(g.target) + " · " + pct + "%</p>" +
      "<p>" + (left === 0 ? "Tercapai! Selamat." : "Kurang " + formatRupiah(left) + " lagi.") + "</p></article>";
  }).join("");
}

function billRowsHtml(state) {
  var today = "2026-11-26";
  return state.bills.slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; }).map(function (b) {
    var d = daysUntil(b.due, today);
    var when = b.paid ? "Sudah dibayar" : d < 0 ? "Terlambat " + (-d) + " hari" : d === 0 ? "Jatuh tempo hari ini" : d + " hari lagi";
    return '<li class="bill-row"><div><strong>' + escapeHtml(b.name) + "</strong>" +
      '<span class="tx-meta">' + formatDateLong(b.due) + " · " + when + "</span></div>" +
      "<strong>" + formatRupiah(b.amount) + "</strong>" +
      '<button type="button" class="btn-small" data-toggle-bill="' + escapeHtml(b.id) + '">' +
      (b.paid ? "Batalkan lunas" : "Tandai lunas") + "</button></li>";
  }).join("");
}
