/* Perhitungan anggaran: total, per kategori, sisa, dan pembagian 50/30/20. */
"use strict";

function sumTransactions(list, kind) {
  return list.filter(function (t) { return t.kind === kind; })
    .reduce(function (acc, t) { return acc + t.amount; }, 0);
}

function totalIncome(state) {
  return sumTransactions(state.transactions, "in");
}

function totalSpent(state) {
  return sumTransactions(state.transactions, "out");
}

function moneyLeft(state) {
  return totalIncome(state) - totalSpent(state);
}

function budgetLabel(state, id) {
  var found = state.budgets.find(function (b) { return b.id === id; });
  return found ? found.label : id;
}

function spentByCategory(state) {
  var result = {};
  state.budgets.forEach(function (b) { result[b.id] = 0; });
  state.transactions.forEach(function (t) {
    if (t.kind === "out" && Object.prototype.hasOwnProperty.call(result, t.category)) {
      result[t.category] += t.amount;
    }
  });
  return result;
}

function categoryRows(state) {
  var spent = spentByCategory(state);
  return state.budgets.map(function (b) {
    var used = spent[b.id] || 0;
    var remaining = b.limit - used;
    var pct = b.limit > 0 ? Math.round((used / b.limit) * 100) : 0;
    return {
      id: b.id, label: b.label, color: b.color, limit: b.limit,
      spent: used, remaining: remaining, percent: pct, over: used > b.limit
    };
  });
}

function totalBudget(state) {
  return state.budgets.reduce(function (acc, b) { return acc + b.limit; }, 0);
}

function savingsTotal(state) {
  return state.goals.reduce(function (acc, g) { return acc + g.saved; }, 0);
}

function unpaidBills(state) {
  return state.bills.filter(function (b) { return !b.paid; });
}

function unpaidBillsTotal(state) {
  return unpaidBills(state).reduce(function (acc, b) { return acc + b.amount; }, 0);
}

function formatRupiah(value) {
  var sign = value < 0 ? "-" : "";
  var abs = Math.abs(Math.round(value));
  return sign + "Rp" + abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function formatShortRupiah(value) {
  if (value >= 1000000) {
    var juta = value / 1000000;
    return "Rp" + (Number.isInteger(juta) ? juta : juta.toFixed(1).replace(".", ",")) + " jt";
  }
  if (value >= 1000) return "Rp" + Math.round(value / 1000) + " rb";
  return formatRupiah(value);
}

function formatDateLong(iso) {
  var parts = iso.split("-");
  var months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return Number(parts[2]) + " " + months[Number(parts[1]) - 1] + " " + parts[0];
}

function daysUntil(dateIso, todayIso) {
  var a = new Date(todayIso + "T00:00:00");
  var b = new Date(dateIso + "T00:00:00");
  return Math.round((b - a) / 86400000);
}

/* Kelompok 50/30/20: kebutuhan, keinginan, tabungan — dari kategori nyata. */
var NEED_IDS = ["makanan", "rumah", "transport", "pendidikan", "kesehatan"];
var WANT_IDS = ["hiburan", "pakaian", "lainnya"];

function fiftyThirtyTwenty(state, income, needPct, wantPct, savePct) {
  var spent = spentByCategory(state);
  function groupTotal(ids) {
    return ids.reduce(function (acc, id) { return acc + (spent[id] || 0); }, 0);
  }
  return {
    income: income,
    needPlan: Math.round(income * needPct / 100),
    wantPlan: Math.round(income * wantPct / 100),
    savePlan: Math.round(income * savePct / 100),
    needActual: groupTotal(NEED_IDS),
    wantActual: groupTotal(WANT_IDS),
    saveActual: totalIncome(state) - totalSpent(state)
  };
}
