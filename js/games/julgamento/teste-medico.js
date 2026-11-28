/* Jogo: Teste Médico (Falso Positivo & Bayes) */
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

    this.prevalence = 0.001; // 0.1%
    this.accuracy = 0.99;    // 99%
    this.population = 100000;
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

    const totalSick = Math.round(this.population * this.prevalence);
    const totalHealthy = this.population - totalSick;
    const truePos = Math.round(totalSick * this.accuracy);
    const falsePos = Math.round(totalHealthy * (1 - this.accuracy));
    const totalPos = truePos + falsePos;
    const realProb = totalPos ? (truePos / totalPos) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Prevalência da Doença</span>
          <span class="metric-value tabular-nums">${formatPercent(this.prevalence, 2)}</span>
          <span class="metric-subtext">1 em cada 1.000 pessoas</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Precisão do Teste</span>
          <span class="metric-value tabular-nums">99.0%</span>
          <span class="metric-subtext">Taxa de sensibilidade técnica</span>
        </div>
        <div class="metric-card" style="border-color: rgba(56, 189, 248, 0.4);">
          <span class="metric-label">Chance Real se Testou Positivo</span>
          <span class="metric-value tabular-nums" style="color: var(--accent);">${formatPercent(realProb, 1)}</span>
          <span class="metric-subtext">P(Doente | Positivo)</span>
        </div>
      </div>

      <div style="background: var(--bg-surface); padding: 24px; border-radius: var(--radius-lg); border: 1px solid var(--border-card); display: flex; flex-direction: column; gap: 14px;">
        <span style="font-size: 15px; font-weight: 800; color: var(--text-white);">Decomposição em 100.000 Habitantes:</span>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px;">
          <div style="padding: 16px; background: rgba(255,255,255,0.03); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
            <div style="font-size: 12px; color: var(--text-muted); font-weight: 700;">PESSOAS SAUDÁVEIS (99.9%)</div>
            <div class="tabular-nums" style="font-size: 22px; font-weight: 800; margin: 4px 0;">${formatNumber(totalHealthy)} pessoas</div>
            <div style="font-size: 12px; color: #f43f5e;">↳ Geram <strong>${formatNumber(falsePos)} falsos positivos</strong> (1% de erro)</div>
          </div>
          <div style="padding: 16px; background: rgba(255,255,255,0.03); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
            <div style="font-size: 12px; color: var(--text-muted); font-weight: 700;">PESSOAS DOENTES (0.1%)</div>
            <div class="tabular-nums" style="font-size: 22px; font-weight: 800; margin: 4px 0;">${formatNumber(totalSick)} pessoas</div>
            <div style="font-size: 12px; color: #10b981;">↳ Geram <strong>${formatNumber(truePos)} verdadeiros positivos</strong></div>
          </div>
        </div>

        <div style="padding: 14px 18px; border-radius: var(--radius-md); background: rgba(0, 240, 255, 0.08); border: 1px solid rgba(0, 240, 255, 0.25); font-size: 14px;">
          Ao todo, <strong>${formatNumber(totalPos)} pessoas</strong> testam positivo. Destas, apenas <strong>${formatNumber(truePos)}</strong> estão doentes: 
          ${formatNumber(truePos)} / ${formatNumber(totalPos)} = <strong>${formatPercent(realProb, 1)}</strong>!
        </div>
      </div>
    `;
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>A Falácia da Taxa Base (Base Rate Fallacy) & Teorema de Bayes:</strong></p>
        <p>A fórmula de Bayes expressa a probabilidade a posteriori:</p>
        <p style="font-family: var(--font-mono); color: var(--accent);">P(Doença | +) = [P(+ | Doença) &times; P(Doença)] / P(+)</p>
        <p>Como a vasta maioria da população é saudável (99.900 pessoas), até uma margem de erro mínima de 1% gera quase 1.000 falsos positivos, superando em dez vezes os 99 verdadeiros doentes da amostra!</p>
      </div>
    `;
  }
}
