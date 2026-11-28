/* Jogo: Dilema dos Prisioneiros */
import { BaseGame } from '../../core/base-game.js';

export class PrisonersDilemmaGame extends BaseGame {
  constructor() {
    super({
      id: 'dilema-prisioneiros',
      title: 'Dilema dos Prisioneiros',
      category: 'estrategia',
      subtitle: 'Cooperar ou Trair? Descubra o Equilíbrio de Nash e a eficácia de Olho por Olho (Tit for Tat).'
    });

    this.round = 0;
    this.history = [];
    this.scores = { player: 0, opponent: 0 };
    this.opponentStrategy = 'tit-for-tat';
  }

  mount(container) {
    super.mount(container);
    this.reset();
  }

  reset() {
    this.round = 0;
    this.history = [];
    this.scores = { player: 0, opponent: 0 };
    this.updateUI();
  }

  getOpponentMove() {
    if (this.opponentStrategy === 'always-defect') return 'defect';
    if (this.opponentStrategy === 'always-cooperate') return 'cooperate';
    if (this.opponentStrategy === 'random') return Math.random() < 0.5 ? 'cooperate' : 'defect';

    // Tit for Tat
    if (this.history.length === 0) return 'cooperate';
    return this.history[0].player;
  }

  playMove(playerMove) {
    const oppMove = this.getOpponentMove();
    let pPts = 0;
    let oPts = 0;

    if (playerMove === 'cooperate' && oppMove === 'cooperate') {
      pPts = 3; oPts = 3;
    } else if (playerMove === 'defect' && oppMove === 'cooperate') {
      pPts = 5; oPts = 0;
    } else if (playerMove === 'cooperate' && oppMove === 'defect') {
      pPts = 0; oPts = 5;
    } else {
      pPts = 1; oPts = 1;
    }

    this.round++;
    this.scores.player += pPts;
    this.scores.opponent += oPts;

    this.history.unshift({
      round: this.round,
      player: playerMove,
      opp: oppMove,
      pPts,
      oPts
    });

    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="dilemmaRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('dilemmaRoot');
    if (!root) return;

    const { scores, round, opponentStrategy, history } = this;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Sua Pontuação</span>
          <span class="metric-value tabular-nums" style="color: #38bdf8;">${scores.player} pts</span>
          <span class="metric-subtext">Média: ${round ? (scores.player / round).toFixed(1) : 0} pts/rodada</span>
        </div>
        <div class="metric-card" style="border-color: rgba(251, 146, 60, 0.35);">
          <span class="metric-label">Pontuação do Oponente</span>
          <span class="metric-value tabular-nums" style="color: #fb923c;">${scores.opponent} pts</span>
          <span class="metric-subtext">Estratégia: ${opponentStrategy}</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Rodada</span>
          <span class="metric-value tabular-nums">#${round}</span>
          <span class="metric-subtext">Partidas iteradas</span>
        </div>
      </div>

      <div style="background: var(--bg-surface); padding: 24px; border-radius: var(--radius-lg); border: 1px solid var(--border-card); display: flex; flex-direction: column; gap: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
          <span style="font-size: 14px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Mente do Oponente:</span>
          <select id="selectStrategy" style="background: var(--bg-deep); color: var(--text-white); border: 1px solid var(--border-card); padding: 8px 14px; border-radius: var(--radius-sm); font-size: 14px; font-weight: 600;">
            <option value="tit-for-tat" ${opponentStrategy === 'tit-for-tat' ? 'selected' : ''}>Olho por Olho (Tit for Tat)</option>
            <option value="always-defect" ${opponentStrategy === 'always-defect' ? 'selected' : ''}>Sempre Trair (Egoísta)</option>
            <option value="always-cooperate" ${opponentStrategy === 'always-cooperate' ? 'selected' : ''}>Sempre Cooperar (Ingênuo)</option>
            <option value="random" ${opponentStrategy === 'random' ? 'selected' : ''}>Aleatório (50/50)</option>
          </select>
        </div>

        <div class="game-controls">
          <button class="btn btn-primary" id="btnCoop" style="background: #10b981; color: #ffffff; padding: 12px 28px; font-size: 15px;">
            Cooperar (+3 se mútuo)
          </button>
          <button class="btn btn-danger" id="btnDefect" style="padding: 12px 28px; font-size: 15px;">
            Trair (+5 se ele cooperar)
          </button>
        </div>
      </div>

      <!-- Trilha das Rodadas Anteriores -->
      <div style="display: flex; gap: 8px; overflow-x: auto; padding: 4px 0;">
        ${history.slice(0, 10).map(h => `
          <div style="padding: 8px 12px; background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); font-size: 12px; text-align: center; flex-shrink: 0;">
            <div style="color: var(--text-muted);">R#${h.round}</div>
            <div style="font-size: 11px; font-weight: 800; margin: 4px 0; color: ${h.player === 'cooperate' ? '#34d399' : '#f43f5e'};">
              ${h.player === 'cooperate' ? 'COOP' : 'TRAIU'} vs <span style="color: ${h.opp === 'cooperate' ? '#34d399' : '#f43f5e'};">${h.opp === 'cooperate' ? 'COOP' : 'TRAIU'}</span>
            </div>
            <div class="tabular-nums" style="font-weight: 700; color: #94a3b8;">+${h.pPts} / +${h.oPts}</div>
          </div>
        `).join('')}
      </div>
    `;

    root.querySelector('#selectStrategy')?.addEventListener('change', (e) => {
      this.opponentStrategy = e.target.value;
      this.reset();
    });
    root.querySelector('#btnCoop')?.addEventListener('click', () => this.playMove('cooperate'));
    root.querySelector('#btnDefect')?.addEventListener('click', () => this.playMove('defect'));
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>Equilíbrio de Nash vs Cooperação Repetida (Axelrod):</strong></p>
        <p>Em uma única rodada isolada, trair é a estratégia dominante e gera o Equilíbrio de Nash ineficiente (1 pt para cada). Porém, na vida real as interações são repetidas.</p>
        <p>No famoso torneio de Robert Axelrod, a estratégia campeã absoluta foi <strong>Olho por Olho (Tit for Tat)</strong>: coopera na primeira jogada e depois replica exatamente o que o outro jogador fez na rodada anterior. Ela pune a traição imediatamente, mas perdoa assim que o oponente volta a cooperar!</p>
      </div>
    `;
  }
}
