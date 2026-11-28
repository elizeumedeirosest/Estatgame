/* Jogo: Dilema dos Prisioneiros */
import { BaseGame } from '../../core/base-game.js';
import { formatNumber } from '../../core/math-utils.js';

export class PrisonersDilemmaGame extends BaseGame {
  constructor() {
    super({
      id: 'dilema-prisioneiros',
      title: 'Dilema dos Prisioneiros',
      category: 'estrategia',
      subtitle: 'Cooperar ou Trair? Descubra o Equilíbrio de Nash e o poder da estratégia Olho por Olho (Tit for Tat).'
    });

    this.round = 0;
    this.history = [];
    this.scores = { player: 0, opponent: 0 };
    this.opponentStrategy = 'tit-for-tat'; // 'tit-for-tat', 'always-defect', 'always-cooperate', 'random'
  }

  mount(container) {
    super.mount(container);
    this.resetGame();
  }

  resetGame() {
    this.round = 0;
    this.history = [];
    this.scores = { player: 0, opponent: 0 };
    this.updateUI();
  }

  getOpponentMove() {
    if (this.opponentStrategy === 'always-defect') return 'defect';
    if (this.opponentStrategy === 'always-cooperate') return 'cooperate';
    if (this.opponentStrategy === 'random') return Math.random() < 0.5 ? 'cooperate' : 'defect';

    // Tit-for-tat: coopera na primeira, depois copia o último movimento do jogador
    if (this.opponentStrategy === 'tit-for-tat') {
      if (this.history.length === 0) return 'cooperate';
      return this.history[this.history.length - 1].player;
    }

    return 'cooperate';
  }

  playMove(playerMove) {
    const opponentMove = this.getOpponentMove();
    let playerPoints = 0;
    let opponentPoints = 0;

    // Matriz de Payoffs (Pontos clássicos de Axelrod)
    // Ambos Cooperam: (3, 3)
    // Você Trai, Oponente Coopera: (5, 0)
    // Você Coopera, Oponente Trai: (0, 5)
    // Ambos Traem: (1, 1)
    if (playerMove === 'cooperate' && opponentMove === 'cooperate') {
      playerPoints = 3; opponentPoints = 3;
    } else if (playerMove === 'defect' && opponentMove === 'cooperate') {
      playerPoints = 5; opponentPoints = 0;
    } else if (playerMove === 'cooperate' && opponentMove === 'defect') {
      playerPoints = 0; opponentPoints = 5;
    } else {
      playerPoints = 1; opponentPoints = 1;
    }

    this.round++;
    this.scores.player += playerPoints;
    this.scores.opponent += opponentPoints;

    this.history.push({
      round: this.round,
      player: playerMove,
      opponent: opponentMove,
      playerPoints,
      opponentPoints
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
          <span class="metric-value tabular-nums" style="color: #3b82f6;">${scores.player} pts</span>
          <span class="metric-subtext">Média: ${round ? (scores.player / round).toFixed(1) : 0} pts/rodada</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Pontuação do Oponente</span>
          <span class="metric-value tabular-nums" style="color: var(--cat-estrategia);">${scores.opponent} pts</span>
          <span class="metric-subtext">Estratégia: ${opponentStrategy}</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Rodada Atual</span>
          <span class="metric-value tabular-nums">${round}</span>
          <span class="metric-subtext">Partidas iteradas</span>
        </div>
      </div>

      <!-- Seletor de Oponente e Ações do Jogador -->
      <div style="background: var(--bg-surface-elevated); padding: 20px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
          <span style="font-size: 13px; font-weight: 600;">Estratégia do Oponente:</span>
          <select id="selectStrategy" style="background: var(--bg-surface); color: var(--text-primary); border: 1px solid var(--border-default); padding: 6px 12px; border-radius: var(--radius-sm); font-size: 13px;">
            <option value="tit-for-tat" ${opponentStrategy === 'tit-for-tat' ? 'selected' : ''}>Olho por Olho (Tit for Tat)</option>
            <option value="always-defect" ${opponentStrategy === 'always-defect' ? 'selected' : ''}>Sempre Trair (Egoísta Estrito)</option>
            <option value="always-cooperate" ${opponentStrategy === 'always-cooperate' ? 'selected' : ''}>Sempre Cooperar (Ingênuo)</option>
            <option value="random" ${opponentStrategy === 'random' ? 'selected' : ''}>Aleatório (50/50)</option>
          </select>
        </div>

        <div style="display: flex; justify-content: center; gap: 16px;">
          <button class="btn btn-primary" id="btnCooperate" style="padding: 12px 28px; font-size: 14px; background: #10b981; border-color: #10b981; color: #ffffff;">
            🤝 Cooperar (+3 se mútuo)
          </button>
          <button class="btn btn-danger" id="btnDefect" style="padding: 12px 28px; font-size: 14px;">
            🗡️ Trair (+5 se ele cooperar)
          </button>
        </div>
      </div>

      <!-- Trilha das Rodadas Anteriores -->
      <div style="background: var(--bg-surface-elevated); padding: 18px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 8px;">
        <span style="font-size: 13px; font-weight: 600;">Últimas Decisões:</span>
        <div style="display: flex; gap: 8px; overflow-x: auto; min-height: 48px; align-items: center;">
          ${history.length === 0 ? '<span style="color: var(--text-tertiary); font-size: 13px;">Faça sua primeira jogada acima.</span>' : ''}
          ${history.slice(-15).map(h => `
            <div style="padding: 6px 10px; border-radius: var(--radius-sm); background: var(--bg-subtle); border: 1px solid var(--border-subtle); font-size: 12px; text-align: center; flex-shrink: 0;">
              <div style="font-size: 10px; color: var(--text-tertiary);">R#${h.round}</div>
              <div>${h.player === 'cooperate' ? '🤝' : '🗡️'} vs ${h.opponent === 'cooperate' ? '🤝' : '🗡️'}</div>
              <div class="tabular-nums" style="font-size: 10px; color: #9ca3af;">+${h.playerPoints} / +${h.opponentPoints}</div>
            </div>
          `).join('')}
        </div>
      </div>

      ${this.renderInsights(
        'Em uma rodada única isolada, o Equilíbrio de Nash força ambos a trair (Defect): trair é dominante porque garante mais pontos se o outro cooperar e evita o pior resultado se o outro trair. Como resultado, ambos ganham apenas 1 ponto em vez de 3.',
        'Nos torneios de Robert Axelrod com jogos repetidos, a estratégia vencedora universal foi <strong>Olho por Olho (Tit for Tat)</strong>: começa cooperando e depois simplesmente faz o que o outro fez na rodada anterior. Ela é clara, generosa, vingativa quando provocada e rápida em perdoar!'
      )}
    `;

    root.querySelector('#selectStrategy')?.addEventListener('change', (e) => {
      this.opponentStrategy = e.target.value;
      this.resetGame();
    });
    root.querySelector('#btnCooperate')?.addEventListener('click', () => this.playMove('cooperate'));
    root.querySelector('#btnDefect')?.addEventListener('click', () => this.playMove('defect'));
  }
}
