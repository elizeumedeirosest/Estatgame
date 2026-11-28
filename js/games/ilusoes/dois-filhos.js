/* Jogo: Problema dos Dois Filhos */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent, formatNumber, runMonteCarlo } from '../../core/math-utils.js';

export class TwoChildrenGame extends BaseGame {
  constructor() {
    super({
      id: 'dois-filhos',
      title: 'Problema dos Dois Filhos',
      category: 'ilusoes',
      subtitle: 'Uma família tem dois filhos. Sabemos que pelo menos um é menino. Qual a chance do outro também ser menino?'
    });

    this.stats = {
      totalEligible: 0,
      bothBoys: 0
    };
  }

  mount(container) {
    super.mount(container);
    this.sampleOneFamily();
  }

  sampleOneFamily() {
    // 0 = Menina, 1 = Menino
    let child1, child2;
    do {
      child1 = Math.random() < 0.5 ? 1 : 0;
      child2 = Math.random() < 0.5 ? 1 : 0;
    } while (child1 === 0 && child2 === 0); // Pelo menos um é menino

    this.stats.totalEligible++;
    if (child1 === 1 && child2 === 1) {
      this.stats.bothBoys++;
    }

    this.currentFamily = { child1, child2 };
    this.updateUI();
  }

  async runBatchSimulation(rounds = 2000) {
    await runMonteCarlo(() => {
      const c1 = Math.random() < 0.5 ? 1 : 0;
      const c2 = Math.random() < 0.5 ? 1 : 0;
      // Condição: pelo menos um é menino
      if (c1 === 1 || c2 === 1) {
        this.stats.totalEligible++;
        if (c1 === 1 && c2 === 1) {
          this.stats.bothBoys++;
        }
      }
    }, rounds, () => this.updateUI());
  }

  render() {
    this.container.innerHTML = `<div id="twoChildrenRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('twoChildrenRoot');
    if (!root) return;

    const rate = this.stats.totalEligible > 0 ? (this.stats.bothBoys / this.stats.totalEligible) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Famílias Amostradas (c/ ≥1 menino)</span>
          <span class="metric-value tabular-nums">${formatNumber(this.stats.totalEligible)}</span>
          <span class="metric-subtext">Famílias com 2 meninas são descartadas</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Ambos Meninos (Taxa Real)</span>
          <span class="metric-value tabular-nums" style="color: var(--cat-ilusoes)">${formatPercent(rate)}</span>
          <span class="metric-subtext">Teoria: 33.3% (1 em 3)</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Ilusão da Resposta</span>
          <span class="metric-value tabular-nums" style="color: #ef4444">50.0%</span>
          <span class="metric-subtext">Erro intuitivo mais comum</span>
        </div>
      </div>

      <!-- Representação Gráfica do Espaço Amostral -->
      <div style="background: var(--bg-surface-elevated); padding: 20px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 14px;">
        <span style="font-size: 14px; font-weight: 600;">Espaço Amostral de 2 Filhos (4 combinações equiprováveis):</span>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px;">
          <div style="padding: 12px; border-radius: var(--radius-sm); border: 1px solid #10b981; background: rgba(16, 185, 129, 0.1); text-align: center;">
            <div style="font-size: 24px;">👦 👦</div>
            <div style="font-size: 12px; font-weight: 600; margin-top: 4px;">Menino, Menino</div>
            <div style="font-size: 11px; color: #86efac;">Válido (Ambos meninos)</div>
          </div>
          <div style="padding: 12px; border-radius: var(--radius-sm); border: 1px solid var(--border-default); background: var(--bg-subtle); text-align: center;">
            <div style="font-size: 24px;">👦 👧</div>
            <div style="font-size: 12px; font-weight: 600; margin-top: 4px;">Menino, Menina</div>
            <div style="font-size: 11px; color: var(--text-secondary);">Válido (1 menino)</div>
          </div>
          <div style="padding: 12px; border-radius: var(--radius-sm); border: 1px solid var(--border-default); background: var(--bg-subtle); text-align: center;">
            <div style="font-size: 24px;">👧 👦</div>
            <div style="font-size: 12px; font-weight: 600; margin-top: 4px;">Menina, Menino</div>
            <div style="font-size: 11px; color: var(--text-secondary);">Válido (1 menino)</div>
          </div>
          <div style="padding: 12px; border-radius: var(--radius-sm); border: 1px dashed rgba(239, 68, 68, 0.4); opacity: 0.35; text-align: center;">
            <div style="font-size: 24px;">👧 👧</div>
            <div style="font-size: 12px; font-weight: 600; margin-top: 4px;">Menina, Menina</div>
            <div style="font-size: 11px; color: #ef4444;">Eliminado pelo enunciado</div>
          </div>
        </div>
      </div>

      <div class="simulation-bar">
        <button class="btn btn-primary" id="btnSampleFamily">Sortear 1 Família</button>
        <div class="sim-actions">
          <button class="btn btn-outline" id="btnSim1k">+1.000 Famílias</button>
          <button class="btn btn-outline" id="btnSim10k">+10.000 Famílias</button>
          <button class="btn btn-danger" id="btnResetTwoKids">Zerar</button>
        </div>
      </div>

      ${this.renderInsights(
        'Pensamos: "Se um é menino, o outro filho só pode ser menino ou menina de forma independente, logo a probabilidade é 50%".',
        'A informação dada é sobre o conjunto da família, não sobre um filho específico pré-determinado (como "o mais velho"). Das 4 possibilidades originais, eliminamos apenas (Menina, Menina). Restam 3 possibilidades igualmente prováveis: (👦,👦), (👦,👧) e (👧,👦). Em apenas 1 delas ambos são meninos: 1/3 (33.3%)!'
      )}
    `;

    root.querySelector('#btnSampleFamily').addEventListener('click', () => this.sampleOneFamily());
    root.querySelector('#btnSim1k').addEventListener('click', () => this.runBatchSimulation(1000));
    root.querySelector('#btnSim10k').addEventListener('click', () => this.runBatchSimulation(10000));
    root.querySelector('#btnResetTwoKids').addEventListener('click', () => {
      this.stats = { totalEligible: 0, bothBoys: 0 };
      this.sampleOneFamily();
    });
  }
}
