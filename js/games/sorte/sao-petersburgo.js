/* Jogo: Paradoxo de São Petersburgo */
import { BaseGame } from '../../core/base-game.js';
import { formatNumber, runMonteCarlo } from '../../core/math-utils.js';

export class SaintPetersburgGame extends BaseGame {
  constructor() {
    super({
      id: 'sao-petersburgo',
      title: 'Paradoxo de São Petersburgo',
      category: 'sorte',
      subtitle: 'Uma moeda é jogada até dar coroa. O prêmio dobra a cada rodada ($2, $4, $8...). Quanto você pagaria para jogar?'
    });

    this.stats = {
      gamesPlayed: 0,
      totalPayout: 0,
      maxPayout: 0,
      payoutCounts: {}
    };
  }

  mount(container) {
    super.mount(container);
    this.playOneGame();
  }

  playOneGame() {
    let flips = 1;
    while (Math.random() < 0.5) {
      flips++;
    }
    const payout = Math.pow(2, flips);

    this.stats.gamesPlayed++;
    this.stats.totalPayout += payout;
    if (payout > this.stats.maxPayout) {
      this.stats.maxPayout = payout;
    }
    this.stats.payoutCounts[payout] = (this.stats.payoutCounts[payout] || 0) + 1;

    this.lastGame = { flips, payout };
    this.updateUI();
  }

  async runBatchSimulation(rounds = 5000) {
    await runMonteCarlo(() => {
      let flips = 1;
      while (Math.random() < 0.5) {
        flips++;
      }
      const payout = Math.pow(2, flips);
      this.stats.gamesPlayed++;
      this.stats.totalPayout += payout;
      if (payout > this.stats.maxPayout) {
        this.stats.maxPayout = payout;
      }
    }, rounds, () => this.updateUI());
  }

  render() {
    this.container.innerHTML = `<div id="stpRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('stpRoot');
    if (!root) return;

    const { stats, lastGame } = this;
    const avgPayout = stats.gamesPlayed ? Math.round(stats.totalPayout / stats.gamesPlayed) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Valor Esperado Teórico</span>
          <span class="metric-value tabular-nums" style="color: var(--cat-sorte)">+∞ (Infinito)</span>
          <span class="metric-subtext">Soma infinita: ∑ (1/2ⁿ × 2ⁿ) = 1 + 1 + 1...</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Média Real Observada</span>
          <span class="metric-value tabular-nums">$ ${formatNumber(avgPayout)}</span>
          <span class="metric-subtext">Em ${formatNumber(stats.gamesPlayed)} partidas</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Maior Prêmio Ocorrido</span>
          <span class="metric-value tabular-nums">$ ${formatNumber(stats.maxPayout)}</span>
          <span class="metric-subtext">Prêmio máximo registrado</span>
        </div>
      </div>

      <!-- Última Partida -->
      <div style="background: var(--bg-surface-elevated); padding: 20px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
        <div>
          <div style="font-size: 13px; color: var(--text-secondary);">Última Rodada:</div>
          <div style="font-size: 18px; font-weight: 600; margin-top: 4px;">
            A moeda deu coroa no lançamento <strong>#${lastGame?.flips || 1}</strong>
          </div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 13px; color: var(--text-secondary);">Prêmio Recebido:</div>
          <div class="tabular-nums" style="font-size: 24px; font-weight: 700; color: #10b981;">
            $ ${formatNumber(lastGame?.payout || 2)}
          </div>
        </div>
      </div>

      <div class="simulation-bar">
        <button class="btn btn-primary" id="btnPlayStp">Jogar 1 Partida</button>
        <div class="sim-actions">
          <button class="btn btn-outline" id="btnSim1k">+1.000 Partidas</button>
          <button class="btn btn-outline" id="btnSim10k">+10.000 Partidas</button>
          <button class="btn btn-danger" id="btnResetStp">Zerar</button>
        </div>
      </div>

      ${this.renderInsights(
        'A teoria matemática clássica diz que o valor esperado é infinito (1 + 1 + 1 + ...). Portanto, qualquer pessoa racional deveria estar disposta a pagar R$ 1.000 ou R$ 1.000.000 por uma única partida!',
        'Na prática, quase ninguém pagaria mais de R$ 25. Em 50% das vezes você ganha apenas $2, e em 75% das vezes ganha no máximo $4. Daniel Bernoulli resolveu isso em 1738 propondo a <em>Teoria da Utilidade Marginal Decrescente</em>: o valor psicológico do dinheiro cresce logaritmicamente, não linearmente.'
      )}
    `;

    root.querySelector('#btnPlayStp')?.addEventListener('click', () => this.playOneGame());
    root.querySelector('#btnSim1k')?.addEventListener('click', () => this.runBatchSimulation(1000));
    root.querySelector('#btnSim10k')?.addEventListener('click', () => this.runBatchSimulation(10000));
    root.querySelector('#btnResetStp')?.addEventListener('click', () => {
      this.stats = { gamesPlayed: 0, totalPayout: 0, maxPayout: 0, payoutCounts: {} };
      this.playOneGame();
    });
  }
}
