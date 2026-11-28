/* Jogo: Dados Não-Transitivos de Efron - Duelo Pedra-Papel-Tesoura */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent, formatNumber } from '../../core/math-utils.js';

export class IntransitiveDiceGame extends BaseGame {
  constructor() {
    super({
      id: 'dados-nao-transitivos',
      title: 'Dados Não-Transitivos de Efron',
      category: 'sorte',
      subtitle: 'Quatro dados onde não há o melhor: quem escolhe primeiro sempre perde para o segundo!'
    });

    this.dice = {
      A: { name: 'Dado A', faces: [4, 4, 4, 4, 0, 0], color: '#38bdf8' },
      B: { name: 'Dado B', faces: [3, 3, 3, 3, 3, 3], color: '#10b981' },
      C: { name: 'Dado C', faces: [6, 6, 2, 2, 2, 2], color: '#fbbf24' },
      D: { name: 'Dado D', faces: [5, 5, 5, 1, 1, 1], color: '#f43f5e' }
    };

    this.playerDie = 'B';
    this.aiDie = 'A';
    this.stats = { playerWins: 0, aiWins: 0, ties: 0, total: 0 };
    this.lastDuel = null;
  }

  mount(container) {
    super.mount(container);
    this.rollDuel();
  }

  setPlayerDie(key) {
    this.playerDie = key;
    const counters = { A: 'D', B: 'A', C: 'B', D: 'C' };
    this.aiDie = counters[key];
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
          <span class="metric-subtext">${stats.playerWins} de ${stats.total} duelos</span>
        </div>
        <div class="metric-card" style="border-color: rgba(244, 63, 94, 0.35);">
          <span class="metric-label">Vitórias da IA (${dice[aiDie].name})</span>
          <span class="metric-value tabular-nums" style="color: #f43f5e;">${formatPercent(aiWinRate)}</span>
          <span class="metric-subtext">Vantagem teórica da IA: 66,7% (2/3)</span>
        </div>
      </div>

      <!-- Seleção de Dados -->
      <div style="background: var(--bg-surface); padding: 20px; border-radius: var(--radius-md); border: 1px solid var(--border-card); display: flex; flex-direction: column; gap: 12px;">
        <span style="font-size: 13px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Escolha o seu dado (a IA contra-atacará automaticamente):</span>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px;">
          ${Object.entries(dice).map(([key, d]) => `
            <button class="btn ${playerDie === key ? 'btn-primary' : 'btn-outline'}" data-die="${key}" style="border-left: 4px solid ${d.color}; display: flex; flex-direction: column; align-items: flex-start; padding: 10px 14px; gap: 4px;">
              <span style="font-weight: 800;">${d.name}</span>
              <span style="font-size: 11px; color: var(--text-muted); font-family: var(--font-mono);">[${d.faces.join(',')}]</span>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Duelo dos Dados -->
      <div style="display: flex; justify-content: center; align-items: center; gap: 32px; padding: 20px 0;">
        <div style="text-align: center;">
          <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); margin-bottom: 8px;">VOCÊ (${dice[playerDie].name})</div>
          <div style="width: 80px; height: 80px; background: var(--bg-surface); border: 3px solid ${dice[playerDie].color}; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 36px; font-weight: 800; box-shadow: 0 0 24px rgba(0,0,0,0.5);">
            ${lastDuel?.pRoll ?? '-'}
          </div>
        </div>

        <div style="font-family: var(--font-display); font-size: 24px; font-weight: 800; color: var(--text-muted);">VS</div>

        <div style="text-align: center;">
          <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); margin-bottom: 8px;">IA (${dice[aiDie].name})</div>
          <div style="width: 80px; height: 80px; background: var(--bg-surface); border: 3px solid ${dice[aiDie].color}; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 36px; font-weight: 800; box-shadow: 0 0 24px rgba(0,0,0,0.5);">
            ${lastDuel?.aRoll ?? '-'}
          </div>
        </div>
      </div>

      <div class="game-controls">
        <button class="btn btn-primary" id="btnRollDice">Rolar Mais 1 Duelo</button>
      </div>
    `;

    root.querySelectorAll('[data-die]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setPlayerDie(btn.getAttribute('data-die'));
      });
    });

    root.querySelector('#btnRollDice')?.addEventListener('click', () => this.rollDuel());
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>A Intransitividade Probabilística de Bradley Efron:</strong></p>
        <p>No raciocínio clássico, se <code>A &gt; B</code> e <code>B &gt; C</code>, esperamos que <code>A &gt; C</code> (transitividade). Nos dados de Efron, a probabilidade quebra essa intuição:</p>
        <p style="font-family: var(--font-mono); color: var(--accent);">A vence B (2/3) &bull; B vence C (2/3) &bull; C vence D (2/3) &bull; D vence A (2/3)</p>
        <p>Quem escolhe o dado primeiro <strong>sempre perde</strong> no longo prazo, pois o adversário sempre tem um dado que vence com exatamente 66,7% de chance, exatamente como Pedra, Papel e Tesoura!</p>
      </div>
    `;
  }
}
