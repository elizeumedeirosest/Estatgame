/* Jogo: Urna de Pólya - Urna visual real com bolas animadas */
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

    this.blue     = 1;
    this.red      = 1;
    this.lastDraw = null;
  }

  mount(container) {
    super.mount(container);
    this.reset();
  }

  reset() {
    this.blue     = 1;
    this.red      = 1;
    this.lastDraw = null;
    this.updateUI();
  }

  draw(count = 1) {
    let last = null;
    for (let i = 0; i < count; i++) {
      const prob = this.blue / (this.blue + this.red);
      if (Math.random() < prob) { this.blue++; last = 'blue'; }
      else { this.red++; last = 'red'; }
    }
    this.lastDraw = last;
    this.updateUI();
  }

  _urnSvg(bRatio) {
    const bodyY   = 50;
    const bodyH   = 110;
    const blueHpx = Math.round(bRatio * bodyH);
    const redHpx  = bodyH - blueHpx;
    const blueY   = bodyY + redHpx; // blue fills from bottom up

    const total      = this.blue + this.red;
    const ballCount  = Math.min(48, total);
    const blueBalls  = Math.round(ballCount * (this.blue / total));
    const ballItems  = Array.from({ length: ballCount }, (_, i) => i < blueBalls ? 'blue' : 'red');

    // Embaralha para aspecto natural
    for (let i = ballItems.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ballItems[i], ballItems[j]] = [ballItems[j], ballItems[i]];
    }

    const balls = ballItems.map((color, idx) => {
      const col = idx % 8;
      const row = Math.floor(idx / 8);
      return `<circle cx="${42 + col * 13}" cy="${148 - row * 14}" r="5"
        fill="${color === 'blue' ? '#38bdf8' : '#f43f5e'}" opacity="0.9"/>`;
    }).join('');

    return `
      <svg viewBox="0 0 180 210" width="160" height="186" style="filter:drop-shadow(0 8px 24px rgba(0,0,0,0.6));">
        <!-- Corpo da urna -->
        <rect x="35" y="${bodyY}" width="110" height="${bodyH}" fill="#1e293b" stroke="#475569" stroke-width="2"/>
        <!-- Líquido colorido (nível) -->
        <rect x="36" y="${bodyY + redHpx}" width="108" height="${blueHpx}" fill="rgba(56,189,248,0.18)"/>
        <rect x="36" y="${bodyY}" width="108" height="${redHpx}" fill="rgba(239,68,68,0.15)"/>
        <!-- Bolas visuais -->
        ${balls}
        <!-- Tampa -->
        <ellipse cx="90" cy="${bodyY}" rx="55" ry="10" fill="#334155" stroke="#64748b" stroke-width="1.5"/>
        <!-- Gargalo -->
        <rect x="62" y="${bodyY - 14}" width="56" height="14" fill="#334155"/>
        <ellipse cx="90" cy="${bodyY - 14}" rx="28" ry="6" fill="#475569" stroke="#64748b" stroke-width="1.5"/>
        <!-- Base -->
        <rect x="25" y="${bodyY + bodyH}" width="130" height="12" rx="4" fill="#475569"/>
        <rect x="15" y="${bodyY + bodyH + 12}" width="150" height="8" rx="4" fill="#334155"/>
        <!-- Rótulo -->
        <text x="90" y="${bodyY + bodyH + 32}" text-anchor="middle" font-size="10" font-weight="700"
          fill="#94a3b8" font-family="monospace">URNA DE PÓLYA</text>
      </svg>
    `;
  }

  render() {
    this.container.innerHTML = `<div id="polyaRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('polyaRoot');
    if (!root) return;

    const total  = this.blue + this.red;
    const bRatio = this.blue / total;
    const rRatio = this.red  / total;

    const drawMsg = this.lastDraw === 'blue'
      ? `<span style="color:#38bdf8;font-weight:800;">Azul sorteada! +1 bola azul adicionada.</span>`
      : this.lastDraw === 'red'
        ? `<span style="color:#f43f5e;font-weight:800;">Vermelha sorteada! +1 bola vermelha adicionada.</span>`
        : `<span style="color:var(--text-muted);">Sorteie para começar.</span>`;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Bolas Azuis</span>
          <span class="metric-value tabular-nums" style="color:#38bdf8;">${formatNumber(this.blue)}</span>
          <span class="metric-subtext">Proporção: ${formatPercent(bRatio)}</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Bolas Vermelhas</span>
          <span class="metric-value tabular-nums" style="color:#f43f5e;">${formatNumber(this.red)}</span>
          <span class="metric-subtext">Proporção: ${formatPercent(rRatio)}</span>
        </div>
        <div class="metric-card" style="border-color:rgba(192,132,252,0.35);">
          <span class="metric-label">Total na Urna</span>
          <span class="metric-value tabular-nums" style="color:#c084fc;">${formatNumber(total)}</span>
          <span class="metric-subtext">Iniciou com 2 bolas (1/1)</span>
        </div>
      </div>

      <div style="background:var(--bg-surface);padding:28px 20px;border-radius:var(--radius-lg);border:1px solid var(--border-card);display:flex;flex-direction:column;align-items:center;gap:20px;">
        <div style="display:flex;align-items:center;gap:32px;flex-wrap:wrap;justify-content:center;">
          ${this._urnSvg(bRatio)}

          <div style="display:flex;flex-direction:column;gap:14px;min-width:160px;">
            <div style="display:flex;justify-content:space-between;font-size:14px;font-weight:700;">
              <span style="color:#38bdf8;">Azul</span>
              <span style="color:#38bdf8;">${formatPercent(bRatio)}</span>
            </div>
            <div style="height:20px;border-radius:10px;overflow:hidden;display:flex;box-shadow:inset 0 2px 8px rgba(0,0,0,0.6);">
              <div style="width:${bRatio * 100}%;background:#38bdf8;transition:width 300ms ease;"></div>
              <div style="width:${rRatio * 100}%;background:#f43f5e;transition:width 300ms ease;"></div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:14px;font-weight:700;">
              <span style="color:#f43f5e;">Vermelho</span>
              <span style="color:#f43f5e;">${formatPercent(rRatio)}</span>
            </div>
            <div style="margin-top:8px;font-size:13px;text-align:center;">${drawMsg}</div>
          </div>
        </div>

        <div class="game-controls">
          <button class="btn btn-primary" id="btnDraw1">Sortear 1 Bola</button>
          <button class="btn btn-outline"  id="btnDraw10">Sortear +10 Rápido</button>
          <button class="btn btn-danger"   id="btnResetPolya">Reiniciar Urna</button>
        </div>
      </div>
    `;

    root.querySelector('#btnDraw1')?.addEventListener('click',      () => this.draw(1));
    root.querySelector('#btnDraw10')?.addEventListener('click',     () => this.draw(10));
    root.querySelector('#btnResetPolya')?.addEventListener('click', () => this.reset());
  }

  getTheoremContent() {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <p><strong>Processos Auto-Reforçados & Dependência de Trajetória (Path Dependence):</strong></p>
        <p>Ao contrário da moeda comum, a Urna de George Pólya possui memória e feedback positivo. As primeiras retiradas têm peso desproporcional sobre todo o futuro.</p>
        <p>A proporção final não converge para 50%, mas estabiliza em uma variável aleatória contínua <code>U ∈ [0, 1]</code>. Em cada execução da urna, ela congela em um valor diferente (pode ser 15%, 52% ou 88%), mostrando como acidentes históricos iniciais determinam monopólios e padrões na economia e na biologia!</p>
      </div>
    `;
  }
}
