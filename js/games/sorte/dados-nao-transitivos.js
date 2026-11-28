/* Jogo: Dados Não-Transitivos (Dados de Efron) */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent, formatNumber, runMonteCarlo } from '../../core/math-utils.js';

export class IntransitiveDiceGame extends BaseGame {
  constructor() {
    super({
      id: 'dados-nao-transitivos',
      title: 'Dados Não-Transitivos de Efron',
      category: 'sorte',
      subtitle: 'Um jogo de dados onde não existe o "melhor dado". O dado A bate o B, B bate o C, C bate o D e D bate o A!'
    });

    // Os 4 dados de Bradley Efron
    this.dice = {
      A: { name: 'Dado A', faces: [4, 4, 4, 4, 0, 0], color: '#3b82f6' },
      B: { name: 'Dado B', faces: [3, 3, 3, 3, 3, 3], color: '#10b981' },
      C: { name: 'Dado C', faces: [6, 6, 2, 2, 2, 2], color: '#f59e0b' },
      D: { name: 'Dado D', faces: [5, 5, 5, 1, 1, 1], color: '#ec4899' }
    };

    this.playerDie = 'B';
    this.aiDie = 'A'; // A vence B em 2/3 das vezes!
    this.stats = { playerWins: 0, aiWins: 0, ties: 0, total: 0 };
  }

  mount(container) {
    super.mount(container);
    this.rollDuel();
  }

  setPlayerDie(key) {
    this.playerDie = key;
    // IA inteligente escolhe o dado que vence o do jogador em 2/3
    const counters = { A: 'D', B: 'A', C: 'B', D: 'C' };
    this.aiDie = counters[key];
    this.stats = { playerWins: 0, aiWins: 0, ties: 0, total: 0 };
    this.rollDuel();
  }

  rollDuel() {
    const pFaces = this.dice[this.playerDie].faces;
    const aFaces = this.dice[this.aiDie].faces;

    const pRoll = pFaces[Math.floor(Math.random() * 6)];
    const aRoll = aFaces[Math.floor(Math.random() * 6)];

    this.stats.total++;
    let winner = 'draw';
    if (pRoll > aRoll) {
      this.stats.playerWins++;
      winner = 'player';
    } else if (aRoll > pRoll) {
      this.stats.aiWins++;
      winner = 'ai';
    } else {
      this.stats.ties++;
    }

    this.lastDuel = { pRoll, aRoll, winner };
    this.updateUI();
  }

  async runBatchSimulation(rounds = 3000) {
    const pFaces = this.dice[this.playerDie].faces;
    const aFaces = this.dice[this.aiDie].faces;

    await runMonteCarlo(() => {
      const p = pFaces[Math.floor(Math.random() * 6)];
      const a = aFaces[Math.floor(Math.random() * 6)];
      this.stats.total++;
      if (p > a) this.stats.playerWins++;
      else if (a > p) this.stats.aiWins++;
      else this.stats.ties++;
    }, rounds, () => this.updateUI());
  }

  render() {
    this.container.innerHTML = `<div id="diceRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('diceRoot');
    if (!root) return;

    const { stats, playerDie, aiDie, dice, lastDuel } = this;
    const pWinRate = stats.total ? (stats.playerWins / stats.total) : 0;
    const aiWinRate = stats.total ? (stats.aiWins / stats.total) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Suas Vitórias (${dice[playerDie].name})</span>
          <span class="metric-value tabular-nums">${formatPercent(pWinRate)}</span>
          <span class="metric-subtext">${formatNumber(stats.playerWins)} vitórias</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Vitórias da IA (${dice[aiDie].name})</span>
          <span class="metric-value tabular-nums" style="color: var(--cat-sorte)">${formatPercent(aiWinRate)}</span>
          <span class="metric-subtext">Teoria da IA: 66.7% (2/3 de vantagem)</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Total de Duelos</span>
          <span class="metric-value tabular-nums">${formatNumber(stats.total)}</span>
          <span class="metric-subtext">Empates: ${formatNumber(stats.ties)}</span>
        </div>
      </div>

      <!-- Escolha do Jogador -->
      <div style="background: var(--bg-surface-elevated); padding: 18px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 12px;">
        <span style="font-size: 13px; font-weight: 600;">Escolha o seu dado (a IA contra-atacará automaticamente):</span>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px;">
          ${Object.entries(dice).map(([key, d]) => `
            <button class="btn ${playerDie === key ? 'btn-primary' : 'btn-outline'}" data-die="${key}" style="border-left: 4px solid ${d.color}; display: flex; flex-direction: column; align-items: flex-start; padding: 10px 12px; gap: 4px;">
              <span style="font-weight: 600;">${d.name}</span>
              <span style="font-size: 11px; color: var(--text-secondary); font-family: var(--font-mono);">Faces: [${d.faces.join(', ')}]</span>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Duelo Visual -->
      <div style="display: flex; justify-content: center; align-items: center; gap: 24px; padding: 20px 0;">
        <div style="text-align: center;">
          <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Seu Dado (${dice[playerDie].name})</div>
          <div style="width: 72px; height: 72px; background: var(--bg-surface-elevated); border: 2px solid ${dice[playerDie].color}; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 700; margin: 0 auto;">
            ${lastDuel?.pRoll ?? '-'}
          </div>
        </div>

        <div style="font-size: 20px; font-weight: 700; color: var(--text-tertiary);">VS</div>

        <div style="text-align: center;">
          <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Dado da IA (${dice[aiDie].name})</div>
          <div style="width: 72px; height: 72px; background: var(--bg-surface-elevated); border: 2px solid ${dice[aiDie].color}; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 700; margin: 0 auto;">
            ${lastDuel?.aRoll ?? '-'}
          </div>
        </div>
      </div>

      <div class="simulation-bar">
        <button class="btn btn-primary" id="btnRollDice">Rolar 1 Duelo</button>
        <div class="sim-actions">
          <button class="btn btn-outline" id="btnSim1k">+1.000 Duelos</button>
          <button class="btn btn-outline" id="btnSim10k">+10.000 Duelos</button>
          <button class="btn btn-danger" id="btnResetDice">Zerar</button>
        </div>
      </div>

      ${this.renderInsights(
        'Intuição da transitividade: Se o dado A é melhor que B, e B é melhor que C, então A necessariamente deve ser muito melhor que C.',
        'As relações de probabilidade nem sempre são transitivas! Os dados de Efron funcionam exatamente como <strong>Pedra, Papel e Tesoura</strong>: A vence B (probabilidade 2/3), B vence C (2/3), C vence D (2/3), e D vence A (2/3). Quem escolhe o dado por segundo sempre tem 66.7% de probabilidade de vencer a longo prazo!'
      )}
    `;

    root.querySelectorAll('[data-die]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setPlayerDie(btn.getAttribute('data-die'));
      });
    });

    root.querySelector('#btnRollDice')?.addEventListener('click', () => this.rollDuel());
    root.querySelector('#btnSim1k')?.addEventListener('click', () => this.runBatchSimulation(1000));
    root.querySelector('#btnSim10k')?.addEventListener('click', () => this.runBatchSimulation(10000));
    root.querySelector('#btnResetDice')?.addEventListener('click', () => {
      this.stats = { playerWins: 0, aiWins: 0, ties: 0, total: 0 };
      this.rollDuel();
    });
  }
}
