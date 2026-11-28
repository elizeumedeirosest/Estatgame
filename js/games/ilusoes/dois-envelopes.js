/* Jogo: Problema dos Dois Envelopes */
import { BaseGame } from '../../core/base-game.js';
import { formatNumber, runMonteCarlo } from '../../core/math-utils.js';

export class TwoEnvelopesGame extends BaseGame {
  constructor() {
    super({
      id: 'dois-envelopes',
      title: 'Problema dos Dois Envelopes',
      category: 'ilusoes',
      subtitle: 'Você tem dois envelopes indistinguíveis. Um contém o dobro do valor do outro. Vale a pena trocar?'
    });

    this.stats = {
      stayGain: 0,
      switchGain: 0,
      rounds: 0
    };
  }

  mount(container) {
    super.mount(container);
    this.startRound();
  }

  startRound() {
    // Base aleatória entre 10 e 500
    const base = Math.floor(Math.random() * 50 + 1) * 10;
    const values = Math.random() < 0.5 ? [base, base * 2] : [base * 2, base];

    this.currentRound = {
      chosenEnvelope: 1,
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

    const initial = this.currentRound.values[0];
    const other = this.currentRound.values[1];

    this.stats.rounds++;
    this.stats.stayGain += initial;
    this.stats.switchGain += other;

    this.updateUI();
  }

  async runBatchSimulation(rounds = 1000) {
    await runMonteCarlo(() => {
      const base = Math.floor(Math.random() * 50 + 1) * 10;
      const valA = Math.random() < 0.5 ? base : base * 2;
      const valB = valA === base ? base * 2 : base;

      this.stats.rounds++;
      this.stats.stayGain += valA;
      this.stats.switchGain += valB;
    }, rounds, () => this.updateUI());
  }

  render() {
    this.container.innerHTML = `<div id="envelopesRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('envelopesRoot');
    if (!root) return;

    const { currentRound, stats } = this;
    const avgStay = stats.rounds ? Math.round(stats.stayGain / stats.rounds) : 0;
    const avgSwitch = stats.rounds ? Math.round(stats.switchGain / stats.rounds) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Média ao Manter (${formatNumber(stats.rounds)} jogos)</span>
          <span class="metric-value tabular-nums">R$ ${formatNumber(avgStay)}</span>
          <span class="metric-subtext">Total: R$ ${formatNumber(stats.stayGain)}</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Média ao Trocar (${formatNumber(stats.rounds)} jogos)</span>
          <span class="metric-value tabular-nums" style="color: var(--cat-ilusoes)">R$ ${formatNumber(avgSwitch)}</span>
          <span class="metric-subtext">Total: R$ ${formatNumber(stats.switchGain)}</span>
        </div>
      </div>

      <!-- Envelopes Visuais -->
      <div style="display: flex; justify-content: center; gap: 32px; margin: 24px 0; flex-wrap: wrap;">
        <div style="width: 170px; height: 120px; background: var(--bg-surface-elevated); border: 2px solid var(--border-default); border-radius: var(--radius-md); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;">
          <span style="font-size: 28px;">✉️</span>
          <span style="font-size: 13px; font-weight: 600;">Seu Envelope</span>
          <span class="tabular-nums" style="font-size: 15px; color: #f59e0b;">
            ${currentRound.resolved ? `R$ ${currentRound.userValue}` : 'R$ ???'}
          </span>
        </div>

        <div style="width: 170px; height: 120px; background: var(--bg-surface-elevated); border: 2px solid var(--border-default); border-radius: var(--radius-md); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;">
          <span style="font-size: 28px;">✉️</span>
          <span style="font-size: 13px; font-weight: 600;">Outro Envelope</span>
          <span class="tabular-nums" style="font-size: 15px; color: #10b981;">
            ${currentRound.resolved ? `R$ ${currentRound.otherValue}` : 'R$ ???'}
          </span>
        </div>
      </div>

      <!-- Ações -->
      <div style="display: flex; justify-content: center; gap: 12px; margin-bottom: 20px;">
        ${!currentRound.resolved ? `
          <button class="btn btn-outline" id="btnKeepEnv">Manter Meu Envelope</button>
          <button class="btn btn-primary" id="btnSwitchEnv">Trocar de Envelope</button>
        ` : `
          <button class="btn btn-primary" id="btnNextEnv">Próxima Rodada</button>
        `}
      </div>

      <div class="simulation-bar">
        <span class="sim-info">Simulador em Lote:</span>
        <div class="sim-actions">
          <button class="btn btn-outline" id="btnSim1k">+1.000 Rodadas</button>
          <button class="btn btn-outline" id="btnSim10k">+10.000 Rodadas</button>
          <button class="btn btn-danger" id="btnResetEnv">Zerar</button>
        </div>
      </div>

      ${this.renderInsights(
        'O argumento sedutor: Se tenho X no meu envelope, o outro tem 2X (com prob 0.5) ou X/2 (com prob 0.5). O valor esperado seria E = 0.5*(2X) + 0.5*(X/2) = 1.25X. Logo, sempre valeria a pena trocar infinitamente!',
        'A falha está em tratar X como uma constante fixa em ambos os cenários. Os dois envelopes foram preenchidos antes: um com A e outro com 2A. A média de qualquer envelope escolhido é sempre (A + 2A)/2 = 1.5A. Trocar não altera a expectativa matemática em um centavo sequer!'
      )}
    `;

    root.querySelector('#btnKeepEnv')?.addEventListener('click', () => this.resolveChoice(false));
    root.querySelector('#btnSwitchEnv')?.addEventListener('click', () => this.resolveChoice(true));
    root.querySelector('#btnNextEnv')?.addEventListener('click', () => this.startRound());
    root.querySelector('#btnSim1k')?.addEventListener('click', () => this.runBatchSimulation(1000));
    root.querySelector('#btnSim10k')?.addEventListener('click', () => this.runBatchSimulation(10000));
    root.querySelector('#btnResetEnv')?.addEventListener('click', () => {
      this.stats = { stayGain: 0, switchGain: 0, rounds: 0 };
      this.startRound();
    });
  }
}
