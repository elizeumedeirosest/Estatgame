/* Jogo: Paradoxo de São Petersburgo - Foco no Prêmio e Decisão */
import { BaseGame } from '../../core/base-game.js';
import { formatNumber } from '../../core/math-utils.js';

export class SaintPetersburgGame extends BaseGame {
  constructor() {
    super({
      id: 'sao-petersburgo',
      title: 'Paradoxo de São Petersburgo',
      category: 'sorte',
      subtitle: 'A moeda dobra o prêmio a cada rodada ($2, $4, $8, $16...). Quanto você pagaria para entrar?'
    });

    this.stats = { gamesPlayed: 0, totalPayout: 0, maxPayout: 0 };
    this.lastGame = null;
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

    this.lastGame = { flips, payout };
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="stpRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('stpRoot');
    if (!root) return;

    const { stats, lastGame } = this;
    const avg = stats.gamesPlayed ? Math.round(stats.totalPayout / stats.gamesPlayed) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Valor Esperado Teórico</span>
          <span class="metric-value tabular-nums" style="color: var(--accent);">+∞ (Infinito)</span>
          <span class="metric-subtext">Soma infinita: ∑ (1/2ⁿ × 2ⁿ) = 1+1+1...</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Média Real dos Seus Prêmios</span>
          <span class="metric-value tabular-nums">$ ${formatNumber(avg)}</span>
          <span class="metric-subtext">Em ${stats.gamesPlayed} partidas jogadas</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Maior Prêmio Ganho</span>
          <span class="metric-value tabular-nums" style="color: var(--accent-gold);">$ ${formatNumber(stats.maxPayout)}</span>
          <span class="metric-subtext">Recorde histórico da mesa</span>
        </div>
      </div>

      <div style="background: var(--bg-surface); padding: 32px; border-radius: var(--radius-lg); border: 1px solid var(--border-card); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; margin: 16px 0;">
        <div>
          <div style="font-size: 13px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700;">Última Partida:</div>
          <div style="font-size: 20px; font-weight: 800; margin-top: 4px;">
            A moeda deu coroa no lançamento <strong>#${lastGame?.flips || 1}</strong>
          </div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 13px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700;">Prêmio Recebido:</div>
          <div class="tabular-nums" style="font-size: 36px; font-weight: 800; color: #10b981;">
            $ ${formatNumber(lastGame?.payout || 2)}
          </div>
        </div>
      </div>

      <div class="game-controls">
        <button class="btn btn-primary" id="btnPlayStp">Jogar Mais 1 Partida</button>
      </div>
    `;

    root.querySelector('#btnPlayStp')?.addEventListener('click', () => this.playOneGame());
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>Teoria da Utilidade Marginal de Daniel Bernoulli (1738):</strong></p>
        <p>Matematicamente, a esperança matemática da aposta é divergente (+∞). No entanto, quase ninguém aceitaria pagar mais de R$ 25 para participar de um jogo desses na vida real.</p>
        <p>Bernoulli resolveu o paradoxo demonstrando que os seres humanos não maximizam o valor monetário absoluto, mas sim a <strong>utilidade subjetiva</strong>, que cresce de forma logarítmica: <code>U(w) = ln(w)</code>. Ganhar R$ 1.000.000 não tem 100.000 vezes a utilidade de ganhar R$ 10 quando a probabilidade é ínfima.</p>
      </div>
    `;
  }
}
