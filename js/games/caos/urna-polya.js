/* Jogo: Urna de Pólya - Reforço & Path Dependence */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent, formatNumber } from '../../core/math-utils.js';

export class PolyaUrnGame extends BaseGame {
  constructor() {
    super({
      id: 'urna-polya',
      title: 'Urna de Pólya',
      category: 'caos',
      subtitle: 'Comece com 1 bola azul e 1 vermelha. Sorteie uma e adicione outra da mesma cor. O acaso congela o futuro.'
    });

    this.blue = 1;
    this.red = 1;
  }

  mount(container) {
    super.mount(container);
    this.reset();
  }

  reset() {
    this.blue = 1;
    this.red = 1;
    this.updateUI();
  }

  draw(count = 1) {
    for (let i = 0; i < count; i++) {
      const prob = this.blue / (this.blue + this.red);
      if (Math.random() < prob) this.blue++;
      else this.red++;
    }
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="polyaRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('polyaRoot');
    if (!root) return;

    const total = this.blue + this.red;
    const bRatio = this.blue / total;
    const rRatio = this.red / total;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Bolas Azuis</span>
          <span class="metric-value tabular-nums" style="color: #38bdf8;">${formatNumber(this.blue)}</span>
          <span class="metric-subtext">Proporção: ${formatPercent(bRatio)}</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Bolas Vermelhas</span>
          <span class="metric-value tabular-nums" style="color: #f43f5e;">${formatNumber(this.red)}</span>
          <span class="metric-subtext">Proporção: ${formatPercent(rRatio)}</span>
        </div>
        <div class="metric-card" style="border-color: rgba(192, 132, 252, 0.35);">
          <span class="metric-label">Total de Bolas na Urna</span>
          <span class="metric-value tabular-nums" style="color: #c084fc;">${formatNumber(total)}</span>
          <span class="metric-subtext">Iniciou com apenas 2 bolas (1 Azul, 1 Vermelha)</span>
        </div>
      </div>

      <!-- Barra de Proporção Colorida -->
      <div style="background: var(--bg-surface); padding: 28px 20px; border-radius: var(--radius-lg); border: 1px solid var(--border-card); display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 700;">
          <span>Proporção Atual na Urna:</span>
          <span>Azul: <strong style="color: #38bdf8;">${formatPercent(bRatio)}</strong> | Vermelho: <strong style="color: #f43f5e;">${formatPercent(rRatio)}</strong></span>
        </div>

        <div style="height: 24px; border-radius: var(--radius-full); overflow: hidden; display: flex; box-shadow: inset 0 2px 8px rgba(0,0,0,0.6);">
          <div style="width: ${bRatio * 100}%; background: #38bdf8; transition: width 150ms ease;"></div>
          <div style="width: ${rRatio * 100}%; background: #f43f5e; transition: width 150ms ease;"></div>
        </div>
      </div>

      <div class="game-controls">
        <button class="btn btn-primary" id="btnDraw1">Tirar 1 Bola (+Reforço)</button>
        <button class="btn btn-outline" id="btnDraw10">Tirar +10 Bolas Rápidas</button>
        <button class="btn btn-danger" id="btnResetPolya">Reiniciar Urna (1/1)</button>
      </div>
    `;

    root.querySelector('#btnDraw1')?.addEventListener('click', () => this.draw(1));
    root.querySelector('#btnDraw10')?.addEventListener('click', () => this.draw(10));
    root.querySelector('#btnResetPolya')?.addEventListener('click', () => this.reset());
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>Processos Auto-Reforçados & Dependência de Trajetória (Path Dependence):</strong></p>
        <p>Ao contrário da moeda comum, a Urna de George Pólya possui memória e feedback positivo. As primeiras retiradas têm peso desproporcional sobre todo o futuro.</p>
        <p>A proporção final não converge para 50%, mas estabiliza em uma variável aleatória contínua <code>U ∈ [0, 1]</code>. Em cada execução da urna, ela congela em um valor diferente (pode ser 15%, 52% ou 88%), mostrando como acidentes históricos iniciais determinam monopólios e padrões na economia e na biologia!</p>
      </div>
    `;
  }
}
