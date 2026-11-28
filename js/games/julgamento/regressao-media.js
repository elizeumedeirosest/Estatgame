/* Jogo: Regressão à Média */
import { BaseGame } from '../../core/base-game.js';
import { formatNumber, randomInt } from '../../core/math-utils.js';

export class RegressionToMeanGame extends BaseGame {
  constructor() {
    super({
      id: 'regressao-media',
      title: 'Regressão à Média',
      category: 'julgamento',
      subtitle: 'Simulador de Treinador: Quando o atleta joga muito mal e toma bronca, ele quase sempre melhora na próxima. A bronca funcionou?'
    });

    this.rounds = 0;
    this.broncaStats = { total: 0, improved: 0 };
    this.elogioStats = { total: 0, dropped: 0 };
    this.athleteHistory = [];
  }

  mount(container) {
    super.mount(container);
    this.simulateMatch();
  }

  simulateMatch() {
    // Desempenho = Habilidade Fixa (70) + Sorte/Ruído (-30 a +30)
    const baseSkill = 70;
    const noise = randomInt(-30, 30);
    const score = Math.max(0, Math.min(100, baseSkill + noise));

    this.currentAthlete = { score, lastAction: null };
    this.updateUI();
  }

  applyCoachAction(action) {
    const prevScore = this.currentAthlete.score;

    // Próxima partida com o mesmo atleta (nova rodada com novo ruído independente)
    const baseSkill = 70;
    const nextNoise = randomInt(-30, 30);
    const nextScore = Math.max(0, Math.min(100, baseSkill + nextNoise));

    if (action === 'bronca') {
      this.broncaStats.total++;
      if (nextScore > prevScore) this.broncaStats.improved++;
    } else if (action === 'elogio') {
      this.elogioStats.total++;
      if (nextScore < prevScore) this.elogioStats.dropped++;
    }

    this.athleteHistory.unshift({
      action,
      prevScore,
      nextScore,
      diff: nextScore - prevScore
    });
    if (this.athleteHistory.length > 8) this.athleteHistory.pop();

    this.currentAthlete = { score: nextScore, lastAction: action };
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="regMeanRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('regMeanRoot');
    if (!root) return;

    const { currentAthlete, broncaStats, elogioStats, athleteHistory } = this;
    const broncaRate = broncaStats.total ? Math.round((broncaStats.improved / broncaStats.total) * 100) : 0;
    const elogioRate = elogioStats.total ? Math.round((elogioStats.dropped / elogioStats.total) * 100) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Pontuação do Atleta Hoje</span>
          <span class="metric-value tabular-nums" style="color: ${currentAthlete.score >= 70 ? '#10b981' : '#ef4444'};">
            ${currentAthlete.score} / 100
          </span>
          <span class="metric-subtext">Habilidade real do atleta: 70 pts</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Após Bronca: Melhorou</span>
          <span class="metric-value tabular-nums" style="color: var(--cat-julgamento)">${broncaRate}%</span>
          <span class="metric-subtext">${formatNumber(broncaStats.improved)} de ${formatNumber(broncaStats.total)} vezes</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Após Elogio: Piorou</span>
          <span class="metric-value tabular-nums" style="color: #f59e0b">${elogioRate}%</span>
          <span class="metric-subtext">${formatNumber(elogioStats.dropped)} de ${formatNumber(elogioStats.total)} vezes</span>
        </div>
      </div>

      <!-- Painel de Decisão do Treinador -->
      <div style="background: var(--bg-surface-elevated); padding: 22px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; align-items: center; gap: 14px;">
        <span style="font-size: 14px; font-weight: 600;">O atleta acabou de pontuar <strong>${currentAthlete.score}</strong>. Como você reage?</span>
        <div style="display: flex; gap: 12px; flex-wrap: wrap; justify-content: center;">
          <button class="btn btn-danger" id="btnBronca">Dar Bronca Severa 🤬</button>
          <button class="btn btn-outline" id="btnNeutro">Manter Silêncio 😐</button>
          <button class="btn btn-primary" id="btnElogio">Elogiar Efusivamente 🌟</button>
        </div>
      </div>

      <!-- Histórico de Partidas Recentes -->
      <div style="background: var(--bg-surface-elevated); padding: 18px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 10px;">
        <span style="font-size: 13px; font-weight: 600;">Registro das Últimas Partidas e Reações:</span>
        <div style="display: flex; flex-direction: column; gap: 6px; font-size: 13px;">
          ${athleteHistory.length === 0 ? '<span style="color: var(--text-tertiary);">Nenhuma partida registrada ainda.</span>' : ''}
          ${athleteHistory.map(h => `
            <div style="display: flex; justify-content: space-between; padding: 6px 12px; background: var(--bg-subtle); border-radius: var(--radius-sm);">
              <span>Ação: <strong>${h.action}</strong> | Antes: ${h.prevScore} pts ➔ Depois: ${h.nextScore} pts</span>
              <span class="tabular-nums" style="color: ${h.diff >= 0 ? '#10b981' : '#ef4444'}; font-weight: 600;">
                ${h.diff >= 0 ? `+${h.diff}` : h.diff} pts
              </span>
            </div>
          `).join('')}
        </div>
      </div>

      ${this.renderInsights(
        'A ilusão clássica observada por Daniel Kahneman em instrutores de voo: Quando um aluno faz uma manobra terrível e leva um grito, na próxima quase sempre melhora. Quando faz uma manobra brilhante e é elogiado, na próxima piora. O treinador conclui erroneamente: "Broncas funcionam, elogios estragam o atleta!".',
        'O atleta não melhorou por causa do grito! Desempenhos extremos (muito acima ou muito abaixo da média) contêm alto teor de sorte/ruído momentâneo. Na rodada seguinte, a pontuação simplesmente <strong>regride em direção à média histórica</strong> por pura probabilidade!'
      )}
    `;

    root.querySelector('#btnBronca')?.addEventListener('click', () => this.applyCoachAction('bronca'));
    root.querySelector('#btnNeutro')?.addEventListener('click', () => this.applyCoachAction('neutro'));
    root.querySelector('#btnElogio')?.addEventListener('click', () => this.applyCoachAction('elogio'));
  }
}
