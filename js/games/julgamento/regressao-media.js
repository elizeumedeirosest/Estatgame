/* Jogo: Regressão à Média */
import { BaseGame } from '../../core/base-game.js';
import { randomInt, formatNumber } from '../../core/math-utils.js';

export class RegressionToMeanGame extends BaseGame {
  constructor() {
    super({
      id: 'regressao-media',
      title: 'Regressão à Média',
      category: 'julgamento',
      subtitle: 'Simulador de Treinador: Quando o atleta vai mal e toma bronca, na próxima melhora. A bronca funcionou?'
    });

    this.broncaStats = { total: 0, improved: 0 };
    this.elogioStats = { total: 0, dropped: 0 };
    this.currentScore = 70;
    this.history = [];
  }

  mount(container) {
    super.mount(container);
    this.newMatch();
  }

  newMatch() {
    const base = 70;
    const noise = randomInt(-30, 30);
    this.currentScore = Math.max(0, Math.min(100, base + noise));
    this.updateUI();
  }

  react(action) {
    const prev = this.currentScore;
    const base = 70;
    const nextNoise = randomInt(-30, 30);
    const next = Math.max(0, Math.min(100, base + nextNoise));

    if (action === 'bronca') {
      this.broncaStats.total++;
      if (next > prev) this.broncaStats.improved++;
    } else if (action === 'elogio') {
      this.elogioStats.total++;
      if (next < prev) this.elogioStats.dropped++;
    }

    this.history.unshift({ action, prev, next, diff: next - prev });
    if (this.history.length > 5) this.history.pop();

    this.currentScore = next;
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="regRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('regRoot');
    if (!root) return;

    const { currentScore, broncaStats, elogioStats, history } = this;
    const bRate = broncaStats.total ? Math.round((broncaStats.improved / broncaStats.total) * 100) : 0;
    const eRate = elogioStats.total ? Math.round((elogioStats.dropped / elogioStats.total) * 100) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Pontuação Atual</span>
          <span class="metric-value tabular-nums" style="color: ${currentScore >= 70 ? '#10b981' : '#f43f5e'};">
            ${currentScore} / 100
          </span>
          <span class="metric-subtext">Habilidade média real do atleta: 70</span>
        </div>
        <div class="metric-card" style="border-color: rgba(56, 189, 248, 0.35);">
          <span class="metric-label">Após Bronca: Melhorou</span>
          <span class="metric-value tabular-nums" style="color: var(--accent);">${bRate}%</span>
          <span class="metric-subtext">${broncaStats.improved} de ${broncaStats.total} vezes</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Após Elogio: Piorou</span>
          <span class="metric-value tabular-nums" style="color: var(--accent-gold);">${eRate}%</span>
          <span class="metric-subtext">${elogioStats.dropped} de ${elogioStats.total} vezes</span>
        </div>
      </div>

      <div style="background: var(--bg-surface); padding: 24px; border-radius: var(--radius-lg); border: 1px solid var(--border-card); display: flex; flex-direction: column; align-items: center; gap: 16px;">
        <span style="font-size: 15px; font-weight: 700;">O atleta acabou de pontuar <strong>${currentScore}</strong>. Como você reage?</span>
        <div class="game-controls">
          <button class="btn btn-danger" id="btnBronca">Dar Bronca 🤬</button>
          <button class="btn btn-outline" id="btnNeutro">Ficar em Silêncio 😐</button>
          <button class="btn btn-primary" id="btnElogio">Elogiar Muito 🌟</button>
        </div>
      </div>

      <!-- Histórico Recente -->
      <div style="display: flex; flex-direction: column; gap: 8px;">
        ${history.map(h => `
          <div style="display: flex; justify-content: space-between; padding: 10px 16px; background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); font-size: 13px;">
            <span>Ação: <strong>${h.action}</strong> | Antes: ${h.prev} pts ➔ Depois: ${h.next} pts</span>
            <span class="tabular-nums" style="color: ${h.diff >= 0 ? '#10b981' : '#f43f5e'}; font-weight: 700;">
              ${h.diff >= 0 ? `+${h.diff}` : h.diff} pts
            </span>
          </div>
        `).join('')}
      </div>
    `;

    root.querySelector('#btnBronca')?.addEventListener('click', () => this.react('bronca'));
    root.querySelector('#btnNeutro')?.addEventListener('click', () => this.react('neutro'));
    root.querySelector('#btnElogio')?.addEventListener('click', () => this.react('elogio'));
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>A Descoberta de Francis Galton e Daniel Kahneman:</strong></p>
        <p>Instrutores de voo e técnicos de futebol costumam acreditar que broncas funcionam e elogios atrapalham o rendimento. Essa conclusão é uma falácia estatística.</p>
        <p>Qualquer desempenho extremo (excepcionalmente brilhante ou excepcionalmente ruim) é fruto de <strong>habilidade + ruído aleatório temporário</strong>. Na rodada seguinte, a sorte temporária desaparece e o desempenho simplesmente <em>regride em direção à média histórica</em> do indivíduo por pura lei da probabilidade!</p>
      </div>
    `;
  }
}
