/* Jogo: Problema dos Dois Envelopes - Foco no Dilema */
import { BaseGame } from '../../core/base-game.js';
import { formatNumber } from '../../core/math-utils.js';

export class TwoEnvelopesGame extends BaseGame {
  constructor() {
    super({
      id: 'dois-envelopes',
      title: 'Problema dos Dois Envelopes',
      category: 'ilusoes',
      subtitle: 'Um envelope contém o dobro do valor do outro. Vale a pena trocar?'
    });

    this.stats = { stayGain: 0, switchGain: 0, rounds: 0 };
    this.currentRound = null;
  }

  mount(container) {
    super.mount(container);
    this.startRound();
  }

  startRound() {
    const base = Math.floor(Math.random() * 50 + 1) * 10;
    const values = Math.random() < 0.5 ? [base, base * 2] : [base * 2, base];

    this.currentRound = {
      values,
      userValue: values[0],
      otherValue: values[1],
      resolved: false,
      switched: false
    };
    this.updateUI();
  }

  resolveChoice(switched) {
    if (this.currentRound.resolved) return;

    this.currentRound.resolved = true;
    this.currentRound.switched = switched;

    this.stats.rounds++;
    this.stats.stayGain += this.currentRound.values[0];
    this.stats.switchGain += this.currentRound.values[1];
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="envelopesRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('envelopesRoot');
    if (!root || !this.currentRound) return;

    const { currentRound, stats } = this;
    const avgStay = stats.rounds ? Math.round(stats.stayGain / stats.rounds) : 0;
    const avgSwitch = stats.rounds ? Math.round(stats.switchGain / stats.rounds) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Média ao Manter</span>
          <span class="metric-value tabular-nums">R$ ${formatNumber(avgStay)}</span>
          <span class="metric-subtext">Total acumulado: R$ ${formatNumber(stats.stayGain)}</span>
        </div>
        <div class="metric-card" style="border-color: var(--border-card);">
          <span class="metric-label">Média ao Trocar</span>
          <span class="metric-value tabular-nums" style="color: var(--accent);">R$ ${formatNumber(avgSwitch)}</span>
          <span class="metric-subtext">Total acumulado: R$ ${formatNumber(stats.switchGain)}</span>
        </div>
      </div>

      <div style="display: flex; justify-content: center; gap: 36px; padding: 28px 0; flex-wrap: wrap;">
        <div style="width: 210px; height: 164px; background: rgba(9, 38, 28, 0.9); border: 2px solid ${currentRound.resolved && !currentRound.switched ? '#fbbf24' : 'rgba(234, 179, 8, 0.35)'}; border-radius: var(--radius-lg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; box-shadow: 0 12px 30px rgba(0,0,0,0.5);">
          <svg viewBox="0 0 64 44" width="60" height="42" fill="none">
            <rect x="2" y="2" width="60" height="40" rx="5" fill="#143d2e" stroke="#eab308" stroke-width="2"/>
            <path d="M4 5L32 25L60 5" stroke="#eab308" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="32" cy="24" r="5" fill="#dc2626" stroke="#fde047" stroke-width="1.5"/>
          </svg>
          <span style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; color: var(--text-muted);">SEU ENVELOPE</span>
          <span class="tabular-nums" style="font-size: 20px; font-weight: 800; color: var(--accent-gold);">
            ${currentRound.resolved ? `R$ ${currentRound.userValue}` : 'R$ ???'}
          </span>
        </div>

        <div style="width: 210px; height: 164px; background: rgba(9, 38, 28, 0.9); border: 2px solid ${currentRound.resolved && currentRound.switched ? '#fbbf24' : 'rgba(234, 179, 8, 0.35)'}; border-radius: var(--radius-lg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; box-shadow: 0 12px 30px rgba(0,0,0,0.5);">
          <svg viewBox="0 0 64 44" width="60" height="42" fill="none">
            <rect x="2" y="2" width="60" height="40" rx="5" fill="#143d2e" stroke="#eab308" stroke-width="2"/>
            <path d="M4 5L32 25L60 5" stroke="#eab308" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="32" cy="24" r="5" fill="#dc2626" stroke="#fde047" stroke-width="1.5"/>
          </svg>
          <span style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; color: var(--text-muted);">OUTRO ENVELOPE</span>
          <span class="tabular-nums" style="font-size: 20px; font-weight: 800; color: var(--accent);">
            ${currentRound.resolved ? `R$ ${currentRound.otherValue}` : 'R$ ???'}
          </span>
        </div>
      </div>

      <div class="game-controls">
        ${!currentRound.resolved ? `
          <button class="btn btn-outline" id="btnKeepEnv">Manter Meu Envelope</button>
          <button class="btn btn-primary" id="btnSwitchEnv">Trocar de Envelope &rarr;</button>
        ` : `
          <button class="btn btn-primary" id="btnNextEnv">Próxima Rodada</button>
        `}
      </div>
    `;

    root.querySelector('#btnKeepEnv')?.addEventListener('click', () => this.resolveChoice(false));
    root.querySelector('#btnSwitchEnv')?.addEventListener('click', () => this.resolveChoice(true));
    root.querySelector('#btnNextEnv')?.addEventListener('click', () => this.startRound());
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>A Falácia do Valor Esperado Infinito:</strong></p>
        <p>O paradoxo surge da suposição incorreta: <em>"Se tenho X, o outro tem 2X (com prob 0.5) ou X/2 (com prob 0.5), logo E = 0.5(2X) + 0.5(X/2) = 1.25X"</em>.</p>
        <p>A falha lógica está em tratar X como uma constante fixa em ambos os cenários. Os dois valores já estavam definidos na mesa antes da escolha: um é A e o outro é 2A. A média de qualquer envelope é sempre (A + 2A)/2 = 1.5A. Trocar não altera a expectativa matemática em nada!</p>
      </div>
    `;
  }
}
