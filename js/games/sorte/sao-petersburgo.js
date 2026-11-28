/* Jogo: Paradoxo de São Petersburgo — Tesouro Imperial com Escada de Prêmios */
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
    const flips = lastGame?.flips || 1;
    const visibleSteps = Math.max(flips, 5);

    const ladderHtml = Array.from({ length: visibleSteps }, (_, idx) => {
      const stepNum = idx + 1;
      const val = Math.pow(2, stepNum);
      let cls = 'stp-step';
      if (stepNum < flips) cls += ' is-passed';
      else if (stepNum === flips) cls += ' is-final';
      return `<div class="${cls}">$${formatNumber(val)}</div>`;
    }).join('');

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Valor Esperado Teórico</span>
          <span class="metric-value tabular-nums" style="color: var(--accent);">+&infin; (Infinito)</span>
          <span class="metric-subtext">Soma infinita: &Sigma; (1/2&sup2; &times; 2&sup2;)</span>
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

      <div style="background: var(--bg-surface); padding: 28px 24px; border-radius: var(--radius-lg); border: 1px solid var(--border-card); display: flex; flex-direction: column; gap: 18px;">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;">
          <div>
            <div style="font-size: 12px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700;">Última Partida</div>
            <div style="font-size: 19px; font-weight: 800; margin-top: 4px;">
              Deu coroa no lançamento <strong>#${flips}</strong>
            </div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700;">Prêmio Recebido</div>
            <div class="tabular-nums" style="font-size: 36px; font-weight: 800; color: #34d399;">
              $ ${formatNumber(lastGame?.payout || 2)}
            </div>
          </div>
        </div>

        <!-- Escada visual de multiplicação -->
        <div class="stp-ladder">${ladderHtml}</div>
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
        <p>Matematicamente, a esperança matemática da aposta é divergente (+&infin;). No entanto, quase ninguém aceitaria pagar mais de R$ 25 para participar de um jogo desses na vida real.</p>
        <p>Bernoulli resolveu o paradoxo demonstrando que os seres humanos não maximizam o valor monetário absoluto, mas sim a <strong>utilidade subjetiva</strong>, que cresce de forma logarítmica: <code>U(w) = ln(w)</code>. Ganhar R$ 1.000.000 não tem 100.000 vezes a utilidade de ganhar R$ 10 quando a probabilidade é ínfima.</p>
      </div>
    `;
  }
}
