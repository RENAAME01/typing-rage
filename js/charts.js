// Post-round visualizations: WPM progression SVG chart and Weak Keys keyboard heatmap
window.TypingRage = window.TypingRage || {};

window.TypingRage.Charts = (function () {
  'use strict';

  const { KEYBOARD_ROWS } = window.TypingRage;

  function renderWpmChart(svgEl, peakLabelEl, samples) {
    const width = 600;
    const height = 120;
    const padX = 12;
    const padY = 14;

    const data = samples.length >= 2 ? samples : [samples[0] || 0, samples[0] || 0];
    const peak = Math.max(...data, 10);
    peakLabelEl.textContent = `Peak: ${Math.max(...data, 0)} WPM`;

    const stepX = (width - padX * 2) / Math.max(data.length - 1, 1);
    const points = data.map((val, idx) => {
      const x = padX + idx * stepX;
      const y = height - padY - ((val / peak) * (height - padY * 2));
      return [Number(x.toFixed(1)), Number(y.toFixed(1))];
    });

    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
    const areaPath = `${linePath} L${points[points.length - 1][0]},${height - padY} L${points[0][0]},${height - padY} Z`;

    const dots = points
      .filter((_, i) => data.length <= 20 || i % Math.ceil(data.length / 15) === 0 || i === data.length - 1)
      .map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="var(--accent)" />`)
      .join('');

    svgEl.innerHTML = `
      <defs>
        <linearGradient id="wpmAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.32" />
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      <line x1="${padX}" y1="${padY}" x2="${width - padX}" y2="${padY}" stroke="var(--chart-grid)" stroke-dasharray="4 4" />
      <line x1="${padX}" y1="${height / 2}" x2="${width - padX}" y2="${height / 2}" stroke="var(--chart-grid)" stroke-dasharray="4 4" />
      <line x1="${padX}" y1="${height - padY}" x2="${width - padX}" y2="${height - padY}" stroke="var(--chart-grid)" />
      <path d="${areaPath}" fill="url(#wpmAreaGrad)" />
      <path d="${linePath}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      ${dots}
    `;
  }

  function renderKeyboardHeatmap(containerEl, summaryEl, mistakeCounts) {
    const entries = Object.entries(mistakeCounts).sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {
      summaryEl.textContent = 'Flawless — 0 missed keys!';
    } else {
      const topList = entries
        .slice(0, 4)
        .map(([ch, n]) => `${ch.toUpperCase()} (${n})`)
        .join(', ');
      summaryEl.textContent = `Top misses: ${topList}`;
    }

    containerEl.innerHTML = '';
    KEYBOARD_ROWS.forEach((row, rIdx) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'flex items-center gap-1';
      if (rIdx === 1) rowEl.style.paddingLeft = '0.75rem';
      if (rIdx === 2) rowEl.style.paddingLeft = '1.5rem';

      row.forEach((key) => {
        const miss = mistakeCounts[key] || 0;
        const keyEl = document.createElement('div');
        let heatClass = '';
        if (miss >= 4) heatClass = 'heat-3';
        else if (miss >= 2) heatClass = 'heat-2';
        else if (miss === 1) heatClass = 'heat-1';

        keyEl.className = `hm-key ${heatClass}`;
        keyEl.textContent = key.toUpperCase();
        keyEl.title = miss > 0
          ? `${key.toUpperCase()}: ${miss} miss${miss > 1 ? 'es' : ''}`
          : `${key.toUpperCase()}: 0 misses`;
        rowEl.appendChild(keyEl);
      });

      containerEl.appendChild(rowEl);
    });
  }

  return {
    renderWpmChart,
    renderKeyboardHeatmap
  };
})();
