/* Jogo: Teste Médico (Falso Positivo & Bayes) - Visualização de dots */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent, formatNumber } from '../../core/math-utils.js';

export class MedicalTestGame extends BaseGame {
  constructor() {
    super({
      id: 'teste-medico',
      title: 'Teste Médico (Falso Positivo)',
      category: 'julgamento',
      subtitle: 'Com teste 99% preciso em doença de 0.1%, testar positivo resulta em apenas 9% de chance real!'
    });

    this.prevalence = 0.001;
    this.accuracy   = 0.99;
  }

  mount(container) {
    super.mount(container);
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="medRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('medRoot');
    if (!root) return;

    const popReal      = 100000;
    const totalSick    = Math.round(popReal * this.prevalence);
    const totalHealthy = popReal - totalSick;
    const truePos      = Math.round(totalSick * this.accuracy);
    const falsePos     = Math.round(totalHealthy * (1 - this.accuracy));
    const totalPos     = truePos + falsePos;
    const realProb     = totalPos ? (truePos / totalPos) : 0;

    /* Grade visual: 1000 pontos = 40 colunas x 25 linhas */
    const COLS = 40, ROWS = 25, TOTAL = COLS * ROWS;
    const sickCount       = Math.round(TOTAL * this.prevalence);
    const positiveSick    = Math.round(sickCount * this.accuracy);
    const positiveHealthy = Math.round((TOTAL - sickCount) * (1 - this.accuracy));

    const dots = [];
    for (let i = 0; i < TOTAL; i++) {
      let type = 'healthy';
      if (i < sickCount) {
        type = i < positiveSick ? 'true-pos' : 'sick-neg';
      } else {
        const hi = i - sickCount;
        if (hi < positiveHealthy) type = 'false-pos';
      }
      dots.push(type);
    }

    // Embaralha para misturar doentes e saudáveis visualmente
    for (let i = dots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [dots[i], dots[j]] = [dots[j], dots[i]];
    }

    const colorMap = {
      'healthy':   'rgba(100,116,139,0.35)',
      'sick-neg':  'rgba(251,146,60,0.7)',
      'true-pos':  '#22c55e',
      'false-pos': '#ef4444'
    };

    const dotsSvg = dots.map((type, idx) => {
      const col = idx % COLS;
      const row = Math.floor(idx / COLS);
      return `<circle cx="${col * 11 + 6}" cy="${row * 11 + 6}" r="4" fill="${colorMap[type]}" opacity="${type === 'healthy' ? '0.4' : '1'}"/>`;
    }).join('');

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Prevalência</span>
          <span class="metric-value tabular-nums">${formatPercent(this.prevalence, 2)}</span>
          <span class="metric-subtext">1 em cada 1.000 pessoas</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Precisão do Teste</span>
          <span class="metric-value tabular-nums">99.0%</span>
          <span class="metric-subtext">Sensibilidade técnica</span>
        </div>
        <div class="metric-card" style="border-color:rgba(217,119,87,0.4);">
          <span class="metric-label">Chance Real se Positivo</span>
          <span class="metric-value tabular-nums" style="color:var(--accent);">${formatPercent(realProb, 1)}</span>
          <span class="metric-subtext">P(Doente | Positivo)</span>
        </div>
      </div>

      <div style="background:var(--bg-surface);padding:24px;border-radius:var(--radius-lg);border:1px solid var(--border-card);display:flex;flex-direction:column;gap:16px;">
        <span style="font-size:15px;font-weight:800;color:var(--text-white);">${formatNumber(TOTAL)} pessoas simuladas</span>

        <svg viewBox="0 0 ${COLS * 11} ${ROWS * 11}" style="width:100%;max-width:520px;margin:0 auto;display:block;">${dotsSvg}</svg>

        <div style="display:flex;flex-wrap:wrap;gap:16px;font-size:12px;font-weight:700;">
          <span style="display:flex;align-items:center;gap:6px;">
            <span style="width:12px;height:12px;border-radius:50%;background:#22c55e;display:inline-block;"></span>
            <span style="color:#86efac;">Verdadeiro Positivo (doente e detectado)</span>
          </span>
          <span style="display:flex;align-items:center;gap:6px;">
            <span style="width:12px;height:12px;border-radius:50%;background:#ef4444;display:inline-block;"></span>
            <span style="color:#fca5a5;">Falso Positivo (saudável e alarmado)</span>
          </span>
          <span style="display:flex;align-items:center;gap:6px;">
            <span style="width:12px;height:12px;border-radius:50%;background:rgba(251,146,60,0.7);display:inline-block;"></span>
            <span style="color:#fdba74;">Doente não detectado</span>
          </span>
          <span style="display:flex;align-items:center;gap:6px;">
            <span style="width:12px;height:12px;border-radius:50%;background:rgba(100,116,139,0.6);display:inline-block;"></span>
            <span style="color:#94a3b8;">Saudável e negativo</span>
          </span>
        </div>

        <div style="padding:14px 18px;border-radius:8px;background:rgba(34,211,238,0.07);border:1px solid rgba(34,211,238,0.22);font-size:14px;">
          Em ${formatNumber(popReal)} habitantes, <strong>${formatNumber(totalPos)} testam positivo</strong>. Desses, apenas <strong>${formatNumber(truePos)}</strong> estão doentes:
          <strong style="color:var(--accent);"> ${formatPercent(realProb, 1)}</strong> de chance real!
        </div>
      </div>
    `;
  }

  getTheoremContent() {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <p><strong>A Falácia da Taxa Base (Base Rate Fallacy) & Teorema de Bayes:</strong></p>
        <p>A fórmula de Bayes expressa a probabilidade a posteriori:</p>
        <p style="font-family:var(--font-mono);color:var(--accent);">P(Doença | +) = [P(+ | Doença) × P(Doença)] / P(+)</p>
        <p>Como a vasta maioria da população é saudável (99.900 pessoas), até uma margem de erro mínima de 1% gera quase 1.000 falsos positivos, superando em dez vezes os 99 verdadeiros doentes da amostra!</p>
      </div>
    `;
  }
}
