/* Jogo: Urna de Pólya (Reforço Probabilístico & Dependência de Trajetória) */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent, formatNumber, runMonteCarlo } from '../../core/math-utils.js';

export class PolyaUrnGame extends BaseGame {
  constructor() {
    super({
      id: 'urna-polya',
      title: 'Urna de Pólya',
      category: 'caos',
      subtitle: 'Comece com 1 bola azul e 1 vermelha. Sorteie uma e adicione outra da mesma cor. Como o reforço afeta o futuro?'
    });

    this.blue = 1;
    this.red = 1;
    this.history = []; // Histórico da proporção azul ao longo do tempo
  }

  mount(container) {
    super.mount(container);
    this.resetUrn();
  }

  resetUrn() {
    this.blue = 1;
    this.red = 1;
    this.history = [0.5];
    this.updateUI();
  }

  drawBall() {
    const total = this.blue + this.red;
    const probBlue = this.blue / total;

    // Sorteio
    if (Math.random() < probBlue) {
      this.blue++;
    } else {
      this.red++;
    }

    const newProb = this.blue / (this.blue + this.red);
    this.history.push(newProb);
    if (this.history.length > 200) this.history.shift();

    this.updateUI();
  }

  async runBatchDraws(count = 1000) {
    await runMonteCarlo(() => {
      const prob = this.blue / (this.blue + this.red);
      if (Math.random() < prob) this.blue++;
      else this.red++;
    }, count, () => {
      this.history.push(this.blue / (this.blue + this.red));
      if (this.history.length > 200) this.history.shift();
      this.updateUI();
    }, 200);
  }

  render() {
    this.container.innerHTML = `<div id="polyaRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('polyaRoot');
    if (!root) return;

    const total = this.blue + this.red;
    const blueRatio = this.blue / total;
    const redRatio = this.red / total;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Bolas Azuis</span>
          <span class="metric-value tabular-nums" style="color: #38bdf8;">${formatNumber(this.blue)}</span>
          <span class="metric-subtext">Proporção: ${formatPercent(blueRatio)}</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Bolas Vermelhas</span>
          <span class="metric-value tabular-nums" style="color: #ef4444;">${formatNumber(this.red)}</span>
          <span class="metric-subtext">Proporção: ${formatPercent(redRatio)}</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Total de Bolas na Urna</span>
          <span class="metric-value tabular-nums">${formatNumber(total)}</span>
          <span class="metric-subtext">Iniciou com 2 bolas (1 Azul, 1 Vermelha)</span>
        </div>
      </div>

      <!-- Barra Visual de Proporção Atual -->
      <div style="background: var(--bg-surface-elevated); padding: 20px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; justify-content: space-between; font-size: 13px;">
          <span>Distribuição Atual na Urna:</span>
          <span>Azul: <strong>${formatPercent(blueRatio)}</strong> | Vermelho: <strong>${formatPercent(redRatio)}</strong></span>
        </div>

        <div style="height: 16px; border-radius: var(--radius-full); overflow: hidden; display: flex;">
          <div style="width: ${blueRatio * 100}%; background: #38bdf8; transition: width 150ms ease;"></div>
          <div style="width: ${redRatio * 100}%; background: #ef4444; transition: width 150ms ease;"></div>
        </div>
      </div>

      <div class="simulation-bar">
        <button class="btn btn-primary" id="btnDrawPolya">Tirar 1 Bola (+Reforço)</button>
        <div class="sim-actions">
          <button class="btn btn-outline" id="btnSimPolya100">+100 Bolas</button>
          <button class="btn btn-outline" id="btnSimPolya1k">+1.000 Bolas</button>
          <button class="btn btn-danger" id="btnResetPolya">Reiniciar Urna (1/1)</button>
        </div>
      </div>

      ${this.renderInsights(
        'Intuição da Lei dos Grandes Números: Como a regra de sorteio é simétrica e neutra, esperaríamos que a proporção final de bolas sempre convergisse de volta para 50% / 50% após muitas rodadas.',
        'Ao contrário da moeda comum, a Urna de Pólya tem <strong>reforço positivo e dependência de trajetória (Path Dependence)</strong>. As primeiras retiradas têm peso desproporcional. Se nos primeiros turnos saírem mais azuis, a probabilidade futura de tirar azul aumenta. A proporção final estabiliza em uma constante aleatória (distribuição uniforme no intervalo [0, 1]) que pode ser 20%, 50% ou 85%, congelando o histórico inicial para sempre!'
      )}
    `;

    root.querySelector('#btnDrawPolya')?.addEventListener('click', () => this.drawBall());
    root.querySelector('#btnSimPolya100')?.addEventListener('click', () => this.runBatchDraws(100));
    root.querySelector('#btnSimPolya1k')?.addEventListener('click', () => this.runBatchDraws(1000));
    root.querySelector('#btnResetPolya')?.addEventListener('click', () => this.resetUrn());
  }
}
