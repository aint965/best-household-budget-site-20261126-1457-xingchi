// Hearth & Ledger — hand-drawn SVG charts. No chart library: the trend
// bars and the category donut are built from the numbers by these two
// functions, so they always match the tables beside them.
(function () {
  'use strict';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // Grouped bar chart: one group per month, one bar per series.
  // series: [{ label, color, values: [n, n, n] }], labels: month names.
  function trendChart(labels, series, opts) {
    var width = (opts && opts.width) || 640;
    var height = (opts && opts.height) || 280;
    var padL = 52, padR = 10, padT = 14, padB = 34;
    var plotW = width - padL - padR;
    var plotH = height - padT - padB;
    var max = 0;
    series.forEach(function (s) {
      s.values.forEach(function (v) { if (v > max) max = v; });
    });
    max = Math.ceil(max / 1000) * 1000 || 1000;

    function y(v) { return padT + plotH - (v / max) * plotH; }

    var out = [];
    out.push('<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Monthly income, spending and savings chart" class="chart-svg">');
    // Gridlines + y labels.
    var steps = 4;
    for (var g = 0; g <= steps; g++) {
      var val = (max / steps) * g;
      var gy = y(val);
      out.push('<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (width - padR) + '" y2="' + gy.toFixed(1) + '" class="gridline"/>');
      out.push('<text x="' + (padL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" class="axis-label">$' + (val / 1000).toFixed(val % 1000 === 0 ? 0 : 1) + 'k</text>');
    }
    var groupW = plotW / labels.length;
    var barW = Math.min(34, (groupW - 24) / series.length);
    labels.forEach(function (label, i) {
      var cx = padL + groupW * i + groupW / 2;
      series.forEach(function (s, j) {
        var v = s.values[i];
        var bw = barW;
        var bx = cx - (series.length * bw + (series.length - 1) * 6) / 2 + j * (bw + 6);
        var by = y(v);
        out.push('<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + bw + '" height="' + Math.max(1, (padT + plotH - by)).toFixed(1) + '" rx="3" fill="' + s.color + '"><title>' + esc(label) + ' ' + esc(s.label) + ': $' + v.toLocaleString('en-US') + '</title></rect>');
      });
      out.push('<text x="' + cx.toFixed(1) + '" y="' + (height - 12) + '" text-anchor="middle" class="axis-label">' + esc(label) + '</text>');
    });
    out.push('</svg>');
    return out.join('\n');
  }

  // Donut chart: slices from [{ label, color, value }], centre shows total.
  function donutChart(slices, totalLabel, totalValue) {
    var size = 240;
    var cx = size / 2, cy = size / 2, r = 92, inner = 58;
    var total = 0;
    slices.forEach(function (s) { total += s.value; });
    var out = [];
    out.push('<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Spending by category chart" class="chart-svg donut">');
    if (total <= 0) {
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#e7e2d6"/>');
    } else {
      var start = -Math.PI / 2;
      slices.forEach(function (s) {
        if (s.value <= 0) return;
        var frac = s.value / total;
        var end = start + frac * Math.PI * 2;
        var large = frac > 0.5 ? 1 : 0;
        var x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
        var x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
        out.push('<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' L ' + cx + ' ' + cy + ' Z" fill="' + s.color + '"><title>' + esc(s.label) + ': $' + s.value.toLocaleString('en-US') + '</title></path>');
        start = end;
      });
    }
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + inner + '" fill="#fffdf8"/>');
    out.push('<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="donut-total">' + esc(totalValue) + '</text>');
    out.push('<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" class="donut-label">' + esc(totalLabel) + '</text>');
    out.push('</svg>');
    return out.join('\n');
  }

  window.HearthCharts = {
    trendChart: trendChart,
    donutChart: donutChart
  };
})();
