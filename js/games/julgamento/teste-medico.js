/* Jogo: Paradoxo do Teste Médico (Teorema de Bayes) */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent, formatNumber } from '../../core/math-utils.js';

export class MedicalTestGame extends BaseGame {
  constructor() {
    super({
      id: 'teste-medico',
      title: 'Paradoxo do Teste Médico (Falso Positivo)',
      category: 'julgamento',
      subtitle: 'Uma doença rara atinge 0.1% da população. O teste tem 99% de precisão. Se você testou positivo, qual a chance real de estar doente?'
    });

    // Parâmetros ajustáveis
    this.prevalence = 0.001; // 1 em 1.000 (0.1%)
    this.accuracy = 0.99;    // 99% sensibilidade e especificidade
    this.population = 100000;
  }

  mount(container) {
    super.mount(container);
    this.updateUI();
  }

  calculateStats() {
    const totalSick = Math.round(this.population * this.prevalence);
    const totalHealthy = this.population - totalSick;

    // Doentes que testam positivo (Verdadeiro Positivo)
    const truePositives = Math.round(totalSick * this.accuracy);
    // Saudáveis que testam positivo por erro (Falso Positivo = 1%)
    const falsePositives = Math.round(totalHealthy * (1 - this.accuracy));

    const totalPositives = truePositives + falsePositives;
    // Probabilidade Real P(Doente | Positivo) = VP / (VP + FP)
    const realProbability = totalPositives > 0 ? (truePositives / totalPositives) : 0;

    return {
      totalSick,
      totalHealthy,
      truePositives,
      falsePositives,
      totalPositives,
      realProbability
    };
  }

  render() {
    this.container.innerHTML = `<div id="medicalRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('medicalRoot');
    if (!root) return;

    const stats = this.calculateStats();

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Prevalência da Doença</span>
          <span class="metric-value tabular-nums">${formatPercent(this.prevalence, 2)}</span>
          <span class="metric-subtext">1 em cada 1.000 pessoas</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Precisão do Teste</span>
          <span class="metric-value tabular-nums">${formatPercent(this.accuracy, 1)}</span>
          <span class="metric-subtext">Taxa de acerto em doentes e sadios</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Chance Real se Testou Positivo</span>
          <span class="metric-value tabular-nums" style="color: var(--cat-julgamento)">${formatPercent(stats.realProbability, 1)}</span>
          <span class="metric-subtext">P(Doente | Teste Positivo)</span>
        </div>
      </div>

      <!-- Decomposição Visual da População de 100.000 -->
      <div style="background: var(--bg-surface-elevated); padding: 22px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 14px;">
        <span style="font-size: 14px; font-weight: 600;">Simulação em uma Amostra de 100.000 Habitantes:</span>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
          <div style="padding: 12px; background: var(--bg-subtle); border-radius: var(--radius-sm); border: 1px solid var(--border-subtle);">
            <div style="font-size: 11px; color: var(--text-secondary);">População Totalmente Saudável:</div>
            <div class="tabular-nums" style="font-size: 18px; font-weight: 600;">${formatNumber(stats.totalHealthy)} pessoas</div>
            <div style="font-size: 11px; color: #ef4444; margin-top: 4px;">↳ Geram <strong>${formatNumber(stats.falsePositives)} falsos positivos</strong> (1%)</div>
          </div>
          <div style="padding: 12px; background: var(--bg-subtle); border-radius: var(--radius-sm); border: 1px solid var(--border-subtle);">
            <div style="font-size: 11px; color: var(--text-secondary);">População Realmente Doente:</div>
            <div class="tabular-nums" style="font-size: 18px; font-weight: 600;">${formatNumber(stats.totalSick)} pessoas</div>
            <div style="font-size: 11px; color: #10b981; margin-top: 4px;">↳ Geram <strong>${formatNumber(stats.truePositives)} verdadeiros positivos</strong></div>
          </div>
        </div>

        <div style="background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); padding: 12px 16px; border-radius: var(--radius-sm); font-size: 13px;">
          No total, ${formatNumber(stats.totalPositives)} pessoas recebem teste positivo. Destas, apenas ${formatNumber(stats.truePositives)} estão doentes de fato: 
          <strong>${formatNumber(stats.truePositives)} / ${formatNumber(stats.totalPositives)} = ${formatPercent(stats.realProbability, 1)}</strong>!
        </div>
      </div>

      ${this.renderInsights(
        'O pânico do paciente: "O médico disse que o teste tem 99% de acerto e meu resultado deu positivo, portanto tenho 99% de chance de ter a doença grave!".',
        'O Teorema de Bayes explica a <strong>Falácia da Taxa Base (Base Rate Fallacy)</strong>. Como a imensa maioria da população é saudável (99.900 pessoas), até mesmo uma margem minúscula de erro de 1% produz quase 1.000 falsos positivos, superando em 10 vezes o número total de doentes reais no país!'
      )}
    `;
  }
}
