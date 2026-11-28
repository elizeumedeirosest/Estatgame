/* Jogo: Problema dos Dois Filhos */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent } from '../../core/math-utils.js';

export class TwoChildrenGame extends BaseGame {
  constructor() {
    super({
      id: 'dois-filhos',
      title: 'Problema dos Dois Filhos',
      category: 'ilusoes',
      subtitle: 'Uma família tem dois filhos. Sabemos que pelo menos um é menino. Qual a probabilidade de ambos serem meninos?'
    });

    this.trials = 0;
    this.bothBoysCount = 0;
    this.currentFamily = null;
  }

  mount(container) {
    super.mount(container);
    this.drawFamily();
  }

  drawFamily() {
    let c1, c2;
    do {
      c1 = Math.random() < 0.5 ? 'menino' : 'menina';
      c2 = Math.random() < 0.5 ? 'menino' : 'menina';
    } while (c1 === 'menina' && c2 === 'menina');

    this.trials++;
    if (c1 === 'menino' && c2 === 'menino') {
      this.bothBoysCount++;
    }

    this.currentFamily = [c1, c2];
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="twoKidsRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('twoKidsRoot');
    if (!root) return;

    const rate = this.trials ? (this.bothBoysCount / this.trials) : 0;
    const isBoth = this.currentFamily[0] === 'menino' && this.currentFamily[1] === 'menino';

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Taxa Real Observada</span>
          <span class="metric-value tabular-nums" style="color: var(--accent-gold);">${formatPercent(rate)}</span>
          <span class="metric-subtext">${this.bothBoysCount} vezes de ${this.trials} famílias válidas</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Teoria Rigorosa</span>
          <span class="metric-value tabular-nums">33.3%</span>
          <span class="metric-subtext">1 caso em 3 possíveis</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Ilusão Intuitiva</span>
          <span class="metric-value tabular-nums" style="color: #ef4444;">50.0%</span>
          <span class="metric-subtext">Erro comum do cérebro</span>
        </div>
      </div>

      <!-- Representação da Família Sorteada -->
      <div style="background: var(--bg-surface); padding: 32px; border-radius: var(--radius-lg); border: 1px solid var(--border-card); display: flex; flex-direction: column; align-items: center; gap: 16px;">
        <span style="font-size: 13px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700;">Família Sorteada:</span>
        <div style="display: flex; gap: 32px; font-size: 56px;">
          <div>${this.currentFamily[0] === 'menino' ? '👦' : '👧'}</div>
          <div>${this.currentFamily[1] === 'menino' ? '👦' : '👧'}</div>
        </div>
        <div style="font-weight: 700; font-size: 16px; color: ${isBoth ? '#10b981' : 'var(--text-body)'};">
          ${isBoth ? 'Ambos são meninos! (1/3)' : 'Apenas um menino (2/3)'}
        </div>
      </div>

      <div class="game-controls">
        <button class="btn btn-primary" id="btnNextFamily">Sortear Outra Família Válida</button>
      </div>
    `;

    root.querySelector('#btnNextFamily')?.addEventListener('click', () => this.drawFamily());
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>Redução do Espaço Amostral:</strong></p>
        <p>Em famílias com dois filhos, existem 4 combinações originais igualmente prováveis:</p>
        <ol style="margin-left: 20px; line-height: 1.8;">
          <li>(Menino, Menino)</li>
          <li>(Menino, Menina)</li>
          <li>(Menina, Menino)</li>
          <li><strike style="color: #ef4444;">(Menina, Menina)</strike> &mdash; <em>Eliminada pelo enunciado ("sabemos que pelo menos um é menino").</em></li>
        </ol>
        <p>Restam apenas <strong>3 possibilidades</strong> válidas. Em apenas 1 delas ambos são meninos: <strong>1/3 = 33,3%</strong>.</p>
        <p>Só seria 50% se a informação especificasse um filho pré-definido (por exemplo: "o filho <em>mais velho</em> é menino").</p>
      </div>
    `;
  }
}
