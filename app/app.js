/* Aplikasi: state, routing hash, dan semua kontrol halaman. */
"use strict";

var STORAGE_KEY = "dompet-rahmawati-v1";
var ROUTES = ["ringkasan", "transaksi", "anggaran", "tujuan", "tagihan", "kalkulator"];

var state = loadState();
var txFilter = { category: "semua", kind: "semua", query: "" };

function loadState() {
  try {
    var raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.budgets)) return parsed;
    }
  } catch (err) { /* penyimpanan tidak tersedia: pakai data awal di memori */ }
  return cloneDefaultState();
}

function saveState() {
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) { /* abaikan */ }
}

function currentRoute() {
  var hash = window.location.hash.replace("#/", "");
  return ROUTES.includes(hash) ? hash : "ringkasan";
}

function showRoute(route) {
  ROUTES.forEach(function (r) {
    var section = document.getElementById("view-" + r);
    if (section) section.hidden = r !== route;
    var link = document.querySelector('a[data-route="' + r + '"]');
    if (link) {
      if (r === route) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  });
  document.getElementById("page-title").textContent = routeTitle(route);
  window.scrollTo(0, 0);
}

function routeTitle(route) {
  var titles = {
    ringkasan: "Ringkasan — Dompet Keluarga Rahmawati",
    transaksi: "Transaksi — Dompet Keluarga Rahmawati",
    anggaran: "Anggaran — Dompet Keluarga Rahmawati",
    tujuan: "Tujuan Tabungan — Dompet Keluarga Rahmawati",
    tagihan: "Tagihan & Pengingat — Dompet Keluarga Rahmawati",
    kalkulator: "Kalkulator 50/30/20 — Dompet Keluarga Rahmawati"
  };
  return titles[route] || titles.ringkasan;
}

function renderAll() {
  document.getElementById("dashboard").innerHTML = dashboardHtml(state);
  document.getElementById("tx-list-wrap").innerHTML = transactionListHtml(state, txFilter);
  document.getElementById("tx-count").textContent =
    state.transactions.filter(function (t) { return t.kind === "out"; }).length + " pengeluaran · " +
    state.transactions.filter(function (t) { return t.kind === "in"; }).length + " pemasukan";
  document.getElementById("budget-cards").innerHTML = budgetRowsHtml(state);
  document.getElementById("budget-total-line").textContent =
    "Total anggaran: " + formatRupiah(totalBudget(state)) + " · Terpakai: " + formatRupiah(totalSpent(state)) +
    " · Sisa anggaran: " + formatRupiah(totalBudget(state) - totalSpent(state));
  document.getElementById("goal-cards").innerHTML = goalCardsHtml(state);
  document.getElementById("goal-total-line").textContent =
    "Total terkumpul: " + formatRupiah(savingsTotal(state)) + " dari " +
    formatRupiah(state.goals.reduce(function (a, g) { return a + g.target; }, 0));
  document.getElementById("bill-list").innerHTML = billRowsHtml(state);
  document.getElementById("bill-summary").textContent =
    unpaidBills(state).length + " dari " + state.bills.length + " tagihan belum lunas · Total belum dibayar: " +
    formatRupiah(unpaidBillsTotal(state));
  fillGoalSelect();
  updateCalculator();
}

function fillCategorySelects() {
  var options = '<option value="semua">Semua kategori</option><option value="Pemasukan">Pemasukan</option>' +
    state.budgets.map(function (b) {
      return '<option value="' + b.id + '">' + escapeHtml(b.label) + "</option>";
    }).join("");
  document.getElementById("filter-category").innerHTML = options;
  document.getElementById("tx-category").innerHTML = state.budgets.map(function (b) {
    return '<option value="' + b.id + '">' + escapeHtml(b.label) + "</option>";
  }).join("");
}

function fillGoalSelect() {
  var select = document.getElementById("goal-select");
  if (!select) return;
  var current = select.value;
  select.innerHTML = state.goals.map(function (g) {
    return '<option value="' + escapeHtml(g.id) + '">' + escapeHtml(g.name) + "</option>";
  }).join("");
  if (state.goals.some(function (g) { return g.id === current; })) select.value = current;
}

function updateCalculator() {
  var incomeInput = document.getElementById("calc-income");
  if (!incomeInput) return;
  var income = Number(incomeInput.value) || 0;
  var needPct = Number(document.getElementById("calc-need").value) || 0;
  var wantPct = Number(document.getElementById("calc-want").value) || 0;
  var savePct = Number(document.getElementById("calc-save").value) || 0;
  var calc = fiftyThirtyTwenty(state, income, needPct, wantPct, savePct);
  var sum = needPct + wantPct + savePct;
  document.getElementById("calc-need-result").textContent = formatRupiah(calc.needPlan);
  document.getElementById("calc-want-result").textContent = formatRupiah(calc.wantPlan);
  document.getElementById("calc-save-result").textContent = formatRupiah(calc.savePlan);
  document.getElementById("calc-actual-need").textContent = formatRupiah(calc.needActual);
  document.getElementById("calc-actual-want").textContent = formatRupiah(calc.wantActual);
  document.getElementById("calc-actual-save").textContent = formatRupiah(calc.saveActual);
  var warn = document.getElementById("calc-warning");
  warn.textContent = sum === 100
    ? "Persentase pas 100%. Pembagian di atas bisa langsung dipakai."
    : "Persentase sekarang " + sum + "%, bukan 100%. Sesuaikan salah satu angka agar totalnya 100%.";
  warn.className = sum === 100 ? "ok-note" : "alert";
}

function newTxId() {
  return "t" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
}

function bindEvents() {
  window.addEventListener("hashchange", function () { showRoute(currentRoute()); });

  document.getElementById("filter-category").addEventListener("change", function (e) {
    txFilter.category = e.target.value; renderAll();
  });
  document.getElementById("filter-kind").addEventListener("change", function (e) {
    txFilter.kind = e.target.value; renderAll();
  });
  document.getElementById("filter-search").addEventListener("input", function (e) {
    txFilter.query = e.target.value; renderAll();
  });

  document.getElementById("tx-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    var amount = Number(form.elements["tx-amount"].value);
    var note = form.elements["tx-note"].value.trim();
    var status = document.getElementById("tx-status");
    if (!note || !(amount > 0) || !form.elements["tx-date"].value) {
      status.textContent = "Lengkapi tanggal, keterangan, dan jumlah yang lebih dari Rp0.";
      return;
    }
    state.transactions.push({
      id: newTxId(),
      date: form.elements["tx-date"].value,
      kind: form.elements["tx-kind"].value,
      category: form.elements["tx-kind"].value === "in" ? "Pemasukan" : form.elements["tx-category"].value,
      note: note,
      amount: Math.round(amount)
    });
    saveState(); renderAll();
    status.textContent = "Transaksi “" + note + "” (" + formatRupiah(amount) + ") tercatat. Total dan grafik sudah diperbarui.";
    form.elements["tx-note"].value = "";
    form.elements["tx-amount"].value = "";
  });

  document.getElementById("tx-list-wrap").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-delete-tx]");
    if (!btn) return;
    var id = btn.getAttribute("data-delete-tx");
    state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
    saveState(); renderAll();
    document.getElementById("tx-status").textContent = "Transaksi dihapus. Total dan grafik sudah diperbarui.";
  });

  document.getElementById("budget-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var changed = false;
    state.budgets.forEach(function (b) {
      var input = e.target.elements["budget-" + b.id];
      var value = Number(input.value);
      if (value >= 0 && value !== b.limit) { b.limit = Math.round(value); changed = true; }
    });
    saveState(); renderAll();
    document.getElementById("budget-status").textContent = changed
      ? "Anggaran disimpan. Batang dan peringatan sudah diperbarui."
      : "Tidak ada perubahan anggaran.";
  });

  document.getElementById("reset-data").addEventListener("click", function () {
    state = cloneDefaultState();
    saveState(); fillCategorySelects(); renderAll();
    document.getElementById("budget-status").textContent = "Data kembali ke contoh awal Keluarga Rahmawati.";
  });

  document.getElementById("goal-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    var amount = Number(form.elements["goal-amount"].value);
    var goal = state.goals.find(function (g) { return g.id === form.elements["goal-select"].value; });
    var status = document.getElementById("goal-status");
    if (!goal || !(amount > 0)) { status.textContent = "Masukkan setoran lebih dari Rp0."; return; }
    goal.saved += Math.round(amount);
    saveState(); renderAll();
    status.textContent = formatRupiah(amount) + " ditambahkan ke “" + goal.name + "”. Progresnya sekarang " +
      Math.round((goal.saved / goal.target) * 100) + "%.";
    form.elements["goal-amount"].value = "";
  });

  document.getElementById("new-goal-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    var name = form.elements["new-goal-name"].value.trim();
    var target = Number(form.elements["new-goal-target"].value);
    var detail = form.elements["new-goal-detail"].value.trim() || "Tujuan baru keluarga";
    if (!name || !(target > 0)) {
      document.getElementById("goal-status").textContent = "Isi nama tujuan dan target lebih dari Rp0.";
      return;
    }
    state.goals.push({ id: newTxId(), name: name, detail: detail, target: Math.round(target), saved: 0 });
    saveState(); renderAll();
    document.getElementById("goal-status").textContent = "Tujuan “" + name + "” dibuat dengan target " + formatRupiah(target) + ".";
    form.reset();
  });

  document.getElementById("bill-list").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-toggle-bill]");
    if (!btn) return;
    var bill = state.bills.find(function (b) { return b.id === btn.getAttribute("data-toggle-bill"); });
    if (bill) { bill.paid = !bill.paid; saveState(); renderAll(); }
  });

  document.getElementById("bill-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    var name = form.elements["bill-name"].value.trim();
    var amount = Number(form.elements["bill-amount"].value);
    var due = form.elements["bill-due"].value;
    if (!name || !(amount > 0) || !due) {
      document.getElementById("bill-status").textContent = "Lengkapi nama, jumlah, dan tanggal jatuh tempo tagihan.";
      return;
    }
    state.bills.push({ id: newTxId(), name: name, amount: Math.round(amount), due: due, paid: false });
    saveState(); renderAll();
    document.getElementById("bill-status").textContent = "Tagihan “" + name + "” ditambahkan, jatuh tempo " + formatDateLong(due) + ".";
    form.reset();
  });

  ["calc-income", "calc-need", "calc-want", "calc-save"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", updateCalculator);
  });
  document.getElementById("calc-reset").addEventListener("click", function () {
    document.getElementById("calc-income").value = totalIncome(state);
    document.getElementById("calc-need").value = 50;
    document.getElementById("calc-want").value = 30;
    document.getElementById("calc-save").value = 20;
    updateCalculator();
  });
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("household-name").textContent = state.household;
  document.getElementById("household-meta").textContent = state.period + " · " + state.city + " · " + state.members;
  document.getElementById("budget-edit-fields").innerHTML = budgetEditHtml(state);
  document.getElementById("calc-income").value = totalIncome(state);
  fillCategorySelects();
  bindEvents();
  renderAll();
  showRoute(currentRoute());
});
