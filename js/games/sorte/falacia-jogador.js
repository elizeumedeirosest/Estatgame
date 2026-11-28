/* Jogo: Falácia do Jogador */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent, formatNumber, runMonteCarlo } from '../../core/math-utils.js';

export class GamblersFallacyGame extends BaseGame {
  constructor() {
    super({
      id: 'falacia-jogador',
      title: 'Falácia do Jogador',
      category: 'sorte',
      subtitle: 'Após 5 caras consecutivas, será que a próxima moeda tem maior probabilidade de dar coroa?'
    });

    this.streakLength = 5;
    this.history = [];
    this.stats = {
      streaksFound: 0,
      nextWasCara: 0,
      nextWasCoroa: 0
    };
  }

  mount(container) {
    super.mount(container);
    this.flipOnce();
  }

  flipOnce() {
    // 0 = Cara, 1 = Coroa
    const result = Math.random() < 0.5 ? 0 : 1;
    this.history.push(result);
    if (this.history.length > 50) this.history.shift();

    // Checar se a sequência anterior formava a streak
    if (this.history.length > this.streakLength) {
      const prevSlice = this.history.slice(-this.streakLength - 1, -1);
      const isAllCara = prevSlice.every(v => v === 0);
      if (isAllCara) {
        this.stats.streaksFound++;
        if (result === 0) this.stats.nextWasCara++;
        else this.stats.nextWasCoroa++;
      }
    }

    this.updateUI();
  }

  async runBatchSimulation(flips = 10000) {
    let consecutiveCaras = 0;
    await runMonteCarlo(() => {
      const flip = Math.random() < 0.5 ? 0 : 1;
      if (consecutiveCaras >= this.streakLength) {
        this.stats.streaksFound++;
        if (flip === 0) this.stats.nextWasCara++;
        else this.stats.nextWasCoroa++;
      }

      if (flip === 0) {
        consecutiveCaras++;
      } else {
        consecutiveCaras = 0;
      }
    }, flips, () => this.updateUI());
  }

  render() {
    this.container.innerHTML = `<div id="gamblerRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('gamblerRoot');
    if (!root) return;

    const { stats, history, streakLength } = this;
    const coroaRate = stats.streaksFound ? (stats.nextWasCoroa / stats.streaksFound) : 0;
    const caraRate = stats.streaksFound ? (stats.nextWasCara / stats.streaksFound) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Sequências de ${streakLength}x Caras</span>
          <span class="metric-value tabular-nums">${formatNumber(stats.streaksFound)}</span>
          <span class="metric-subtext">Eventos condicionais observados</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Próximo = Coroa (Compensou?)</span>
          <span class="metric-value tabular-nums" style="color: var(--cat-sorte)">${formatPercent(coroaRate)}</span>
          <span class="metric-subtext">${formatNumber(stats.nextWasCoroa)} vezes</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Próximo = Cara (Repetiu)</span>
          <span class="metric-value tabular-nums">${formatPercent(caraRate)}</span>
          <span class="metric-subtext">${formatNumber(stats.nextWasCara)} vezes</span>
        </div>
      </div>

      <!-- Trilha dos Últimos Lançamentos -->
      <div style="background: var(--bg-surface-elevated); padding: 18px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 10px;">
        <span style="font-size: 13px; font-weight: 600;">Histórico Recente de Lançamentos:</span>
        <div class="coin-track">
          ${history.length === 0 ? '<span style="color: var(--text-tertiary); font-size: 13px;">Nenhum lançamento ainda.</span>' : ''}
          ${history.map(c => `
            <div class="coin-item ${c === 0 ? 'coin-cara' : 'coin-coroa'}">
              ${c === 0 ? 'K' : 'C'}
            </div>
          `).join('')}
        </div>
        <div style="display: flex; gap: 16px; font-size: 11px; color: var(--text-secondary);">
          <span><strong style="color: #38bdf8;">K</strong> = Cara</span>
          <span><strong style="color: #f59e0b;">C</strong> = Coroa</span>
        </div>
      </div>

      <div class="simulation-bar">
        <button class="btn btn-primary" id="btnFlipSingle">Lançar Moeda</button>
        <div class="sim-actions">
          <button class="btn btn-outline" id="btnSim10k">+10.000 Lançamentos</button>
          <button class="btn btn-outline" id="btnSim50k">+50.000 Lançamentos</button>
          <button class="btn btn-danger" id="btnResetGambler">Zerar</button>
        </div>
      </div>

      ${this.renderInsights(
        'A crença intuitiva: "A moeda já deu cara 5 vezes seguidas, o universo precisa equilibrar a média logo, então a próxima chance de coroa é muito maior!".',
        'A moeda não tem memória, cérebro nem consciência histórica. Cada lançamento é um evento estatisticamente independente com exatamente 50% de probabilidade, não importa se deram 5, 10 ou 100 caras antes.'
      )}
    `;

    root.querySelector('#btnFlipSingle')?.addEventListener('click', () => this.flipOnce());
    root.querySelector('#btnSim10k')?.addEventListener('click', () => this.runBatchSimulation(10000));
    root.querySelector('#btnSim50k')?.addEventListener('click', () => this.runBatchSimulation(50000));
    root.querySelector('#btnResetGambler')?.addEventListener('click', () => {
      this.history = [];
      this.stats = { streaksFound: 0, nextWasCara: 0, nextWasCoroa: 0 };
      this.updateUI();
    });
  }
}
