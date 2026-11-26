/* Grafik SVG gambar tangan: donat kategori dan batang bulanan. Tanpa pustaka. */
"use strict";

function polar(cx, cy, radius, angleDeg) {
  var rad = (angleDeg - 90) * Math.PI / 180;
  return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
}

function donutChart(rows, size) {
  var total = rows.reduce(function (acc, r) { return acc + r.spent; }, 0) || 1;
  var cx = size / 2, cy = size / 2, radius = size / 2 - 14, inner = radius - 26;
  var start = 0, parts = [];
  rows.forEach(function (r) {
    if (r.spent <= 0) return;
    var sweep = (r.spent / total) * 360;
    var end = start + sweep;
    var large = sweep > 180 ? 1 : 0;
    var p1 = polar(cx, cy, radius, start), p2 = polar(cx, cy, radius, end);
    var q2 = polar(cx, cy, inner, end), q1 = polar(cx, cy, inner, start);
    parts.push('<path d="M ' + p1[0].toFixed(1) + " " + p1[1].toFixed(1) +
      " A " + radius + " " + radius + " 0 " + large + " 1 " + p2[0].toFixed(1) + " " + p2[1].toFixed(1) +
      " L " + q2[0].toFixed(1) + " " + q2[1].toFixed(1) +
      " A " + inner + " " + inner + " 0 " + large + " 0 " + q1[0].toFixed(1) + " " + q1[1].toFixed(1) +
      ' Z" fill="' + r.color + '"><title>' + r.label + ": " + formatRupiah(r.spent) + "</title></path>");
    start = end;
  });
  var center = '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="donut-total">' +
    formatShortRupiah(total) + '</text><text x="' + cx + '" y="' + (cy + 16) +
    '" text-anchor="middle" class="donut-label">terpakai</text>';
  return '<svg viewBox="0 0 ' + size + " " + size + '" role="img" aria-label="Donat pengeluaran per kategori">' +
    parts.join("") + center + "</svg>";
}

function monthlyBarChart(months, width, height) {
  var padLeft = 8, padBottom = 26, padTop = 14, chartH = height - padTop - padBottom;
  var maxVal = Math.max.apply(null, months.map(function (m) { return Math.max(m.income, m.spent); }));
  var slot = (width - padLeft * 2) / months.length;
  var barW = Math.min(22, slot / 3.2);
  var bars = [], labels = [];
  months.forEach(function (m, i) {
    var x = padLeft + i * slot + slot / 2;
    var inH = (m.income / maxVal) * chartH;
    var outH = (m.spent / maxVal) * chartH;
    var yBase = padTop + chartH;
    bars.push('<rect x="' + (x - barW - 3).toFixed(1) + '" y="' + (yBase - inH).toFixed(1) +
      '" width="' + barW + '" height="' + inH.toFixed(1) + '" rx="3" fill="#14635d"><title>' + m.month +
      " pemasukan " + formatRupiah(m.income) + "</title></rect>");
    bars.push('<rect x="' + (x + 3).toFixed(1) + '" y="' + (yBase - outH).toFixed(1) +
      '" width="' + barW + '" height="' + outH.toFixed(1) + '" rx="3" fill="#e8a33d"><title>' + m.month +
      " pengeluaran " + formatRupiah(m.spent) + "</title></rect>");
    labels.push('<text x="' + x.toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" class="bar-label">' + m.month + "</text>");
  });
  return '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Batang pemasukan dan pengeluaran 6 bulan">' +
    bars.join("") + labels.join("") + "</svg>";
}

function progressBar(percent, color) {
  var capped = Math.max(0, Math.min(100, percent));
  var cls = percent > 100 ? "bar bar-over" : "bar";
  return '<div class="track" role="progressbar" aria-valuenow="' + Math.round(percent) +
    '" aria-valuemin="0" aria-valuemax="100"><div class="' + cls + '" style="width:' + capped + "%;background:" + color + '"></div></div>';
}
