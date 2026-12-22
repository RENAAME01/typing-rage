// Shareable 1200x630 PNG Score Card generator (active theme colors + WPM chart)
window.TypingRage = window.TypingRage || {};

window.TypingRage.Share = (function () {
  'use strict';

  function getThemePalette() {
    const styles = getComputedStyle(document.documentElement);
    const read = (prop, fallback) => {
      const val = styles.getPropertyValue(prop).trim();
      return val || fallback;
    };

    return {
      bgMain: read('--bg-main', '#0f1117'),
      bgCard: read('--bg-card', '#161922'),
      bgElevated: read('--bg-elevated', '#1e2230'),
      border: read('--border-subtle', '#232838'),
      textPrimary: read('--text-primary', '#e5e7eb'),
      textSecondary: read('--text-secondary', '#94a3b8'),
      textMuted: read('--text-muted', '#64748b'),
      accent: read('--accent', '#f59e0b'),
      accentSoft: read('--accent-soft', 'rgba(245, 158, 11, 0.14)'),
      accentBorder: read('--accent-border', 'rgba(245, 158, 11, 0.42)'),
      ghost: read('--ghost', '#38bdf8'),
      chartGrid: read('--chart-grid', 'rgba(148, 163, 184, 0.14)')
    };
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function drawPill(ctx, text, rightX, y, bg, border, color) {
    ctx.font = '600 18px Inter, system-ui, sans-serif';
    const textW = ctx.measureText(text).width;
    const padX = 18;
    const w = textW + padX * 2;
    const h = 38;
    const x = rightX - w;

    drawRoundedRect(ctx, x, y, w, h, 19);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(text, x + w / 2, y + h / 2 + 1);
    ctx.textAlign = 'left';

    return x - 12;
  }

  function drawBrandBadge(ctx, x, y, size, palette) {
    drawRoundedRect(ctx, x, y, size, size, 14);
    ctx.fillStyle = palette.bgElevated;
    ctx.fill();
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = palette.accent;
    ctx.font = '700 26px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TR', x + size / 2, y + size / 2 + 1);
    ctx.textAlign = 'left';
  }

  function renderScoreCardCanvas(canvas, result) {
    if (!canvas || !result) return;
    const W = 1200;
    const H = 630;
    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext('2d');
    const p = getThemePalette();

    // Background fill
    ctx.fillStyle = p.bgMain;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial glow in top-left corner
    const glow = ctx.createRadialGradient(140, 80, 20, 140, 80, 480);
    glow.addColorStop(0, p.accentSoft);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Main outer card
    drawRoundedRect(ctx, 36, 32, W - 72, H - 64, 28);
    ctx.fillStyle = p.bgCard;
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Header: Brand Logo + Title
    drawBrandBadge(ctx, 72, 64, 58, p);
    ctx.fillStyle = p.textPrimary;
    ctx.font = '700 30px Inter, system-ui, sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText('Typing Rage', 148, 66);

    ctx.fillStyle = p.textMuted;
    ctx.font = '500 17px Inter, system-ui, sans-serif';
    ctx.fillText(`${result.modeLabel}  •  Speed & Accuracy Trainer`, 148, 102);

    // Top-right achievement pills (PB / Ghost)
    let pillRightX = W - 72;
    if (result.isNewBest) {
      pillRightX = drawPill(ctx, '★ New Personal Best', pillRightX, 74, p.accentSoft, p.accentBorder, p.accent);
    }
    if (result.ghostText) {
      pillRightX = drawPill(
        ctx,
        result.ghostText,
        pillRightX,
        74,
        'rgba(56, 189, 248, 0.14)',
        'rgba(56, 189, 248, 0.42)',
        p.ghost
      );
    }

    // Primary Metrics Grid (5 cards across)
    const metrics = [
      { label: 'NET WPM', value: String(result.wpm), color: p.accent, big: true },
      { label: 'ACCURACY', value: `${result.accuracy}%`, color: p.textPrimary },
      { label: 'RAW WPM', value: String(result.rawWpm), color: p.textPrimary },
      { label: 'CONSISTENCY', value: `${result.consistency}%`, color: p.textPrimary },
      { label: 'MAX STREAK', value: String(result.maxStreak), color: '#22c55e' }
    ];

    const gridX = 72;
    const gridY = 152;
    const gridW = W - 144;
    const gap = 18;
    const cardW = (gridW - gap * (metrics.length - 1)) / metrics.length;
    const cardH = 142;

    metrics.forEach((m, idx) => {
      const cx = gridX + idx * (cardW + gap);
      drawRoundedRect(ctx, cx, gridY, cardW, cardH, 18);
      ctx.fillStyle = p.bgElevated;
      ctx.fill();
      ctx.strokeStyle = m.big ? p.accentBorder : p.border;
      ctx.lineWidth = m.big ? 2 : 1.5;
      ctx.stroke();

      ctx.fillStyle = p.textMuted;
      ctx.font = '600 14px Inter, system-ui, sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(m.label, cx + 20, gridY + 20);

      ctx.fillStyle = m.color;
      ctx.font = m.big
        ? '700 62px "JetBrains Mono", ui-monospace, monospace'
        : '700 44px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(m.value, cx + 20, m.big ? gridY + 52 : gridY + 62);
    });

    // WPM Chart Panel
    const chartX = 72;
    const chartY = 316;
    const chartW = W - 144;
    const chartH = 210;

    drawRoundedRect(ctx, chartX, chartY, chartW, chartH, 20);
    ctx.fillStyle = p.bgElevated;
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const samples = result.wpmTimeline && result.wpmTimeline.length >= 2
      ? result.wpmTimeline
      : [result.wpm || 0, result.wpm || 0];
    const peakVal = Math.max(...samples, 0);
    const scalePeak = Math.max(peakVal, 10);

    ctx.fillStyle = p.textSecondary;
    ctx.font = '600 15px Inter, system-ui, sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText('WPM Over Time', chartX + 24, chartY + 18);

    ctx.fillStyle = p.textMuted;
    ctx.font = '600 15px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`Peak: ${peakVal} WPM`, chartX + chartW - 24, chartY + 18);
    ctx.textAlign = 'left';

    // Plot area inside chart panel
    const plotX = chartX + 28;
    const plotY = chartY + 54;
    const plotW = chartW - 56;
    const plotH = chartH - 76;

    // Horizontal grid lines
    ctx.strokeStyle = p.chartGrid;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([6, 6]);
    [0, 0.5, 1].forEach((ratio) => {
      const ly = plotY + plotH * ratio;
      ctx.beginPath();
      ctx.moveTo(plotX, ly);
      ctx.lineTo(plotX + plotW, ly);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    const stepX = plotW / Math.max(samples.length - 1, 1);
    const pts = samples.map((val, i) => ({
      x: plotX + i * stepX,
      y: plotY + plotH - (val / scalePeak) * plotH
    }));

    // Area fill under WPM line
    const areaGrad = ctx.createLinearGradient(0, plotY, 0, plotY + plotH);
    areaGrad.addColorStop(0, p.accentSoft);
    areaGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.beginPath();
    pts.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.lineTo(pts[pts.length - 1].x, plotY + plotH);
    ctx.lineTo(pts[0].x, plotY + plotH);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // WPM line
    ctx.beginPath();
    pts.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Key point dots
    ctx.fillStyle = p.accent;
    pts.forEach((pt, i) => {
      if (samples.length <= 20 || i % Math.ceil(samples.length / 15) === 0 || i === samples.length - 1) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Footer bar inside card
    ctx.fillStyle = p.textMuted;
    ctx.font = '500 15px "JetBrains Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `Chars: ${result.correct} correct / ${result.incorrect} missed   •   Best: ${result.bestWpm} WPM`,
      72,
      H - 64
    );

    ctx.textAlign = 'right';
    ctx.fillText(`${result.dateLabel}  •  Typing Rage v1.3.0`, W - 72, H - 64);
    ctx.textAlign = 'left';
  }

  function downloadPng(canvas, result) {
    if (!canvas) return false;
    const safeMode = String((result && result.modeLabel) || 'run')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const wpm = (result && result.wpm) || 0;
    const filename = `typing-rage-${wpm}wpm-${safeMode}.png`;

    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  }

  async function copyImage(canvas) {
    if (!canvas || !navigator.clipboard || typeof ClipboardItem === 'undefined') {
      return { ok: false, message: 'Clipboard image copy is not supported here — use Download PNG instead.' };
    }
    try {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) return { ok: false, message: 'Could not encode PNG image.' };
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      return { ok: true, message: 'Score card image copied to clipboard!' };
    } catch (_) {
      return { ok: false, message: 'Clipboard image copy blocked — use Download PNG instead.' };
    }
  }

  function buildSummaryText(result) {
    if (!result) return '';
    const badges = [];
    if (result.isNewBest) badges.push('New PB');
    if (result.ghostText) badges.push(result.ghostText);
    const badgeSuffix = badges.length > 0 ? ` [${badges.join(' | ')}]` : '';
    return `Typing Rage (${result.modeLabel}) — ${result.wpm} WPM | ${result.accuracy}% Acc | Raw ${result.rawWpm} | ${result.consistency}% Consistency | Streak ${result.maxStreak}${badgeSuffix}`;
  }

  async function copyText(result) {
    const text = buildSummaryText(result);
    if (!text) return { ok: false, message: 'No result available to copy.' };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return { ok: true, message: 'Result summary copied to clipboard!' };
      }
    } catch (_) {
      // Fall through to execCommand fallback
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return { ok: true, message: 'Result summary copied to clipboard!' };
    } catch (_) {
      return { ok: false, message: 'Could not copy text to clipboard.' };
    }
  }

  return {
    renderScoreCardCanvas,
    downloadPng,
    copyImage,
    copyText,
    buildSummaryText
  };
})();
