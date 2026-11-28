/* Jogo: Colecionador de Cupons - Quantos pacotes para completar a coleção? */
import { BaseGame } from '../../core/base-game.js';
import { formatNumber } from '../../core/math-utils.js';

export class CouponCollectorGame extends BaseGame {
  constructor() {
    super({
      id: 'colecionador-cupons',
      title: 'Colecionador de Cupons',
      category: 'caos',
      subtitle: 'Comprando pacotes com figurinhas aleatórias, quantos você precisa para completar a coleção?'
    });

    this.N         = 10; // tamanho da coleção
    this.collected = new Set();
    this.packs     = 0;
    this.done      = false;
    this.autoInt   = null;
  }

  mount(container) {
    super.mount(container);
    this.reset();
  }

  destroy() {
    this._stopAuto();
    super.destroy();
  }

  reset() {
    this._stopAuto();
    this.collected = new Set();
    this.packs     = 0;
    this.done      = false;
    this.updateUI();
  }

  _stopAuto() {
    if (this.autoInt) { clearInterval(this.autoInt); this.autoInt = null; }
  }

  _harmonic(n) {
    let h = 0;
    for (let i = 1; i <= n; i++) h += 1 / i;
    return h;
  }

  _expectedPacks() {
    return Math.round(this.N * this._harmonic(this.N));
  }

  buyPack(count = 1) {
    if (this.done) return;
    for (let i = 0; i < count; i++) {
      this.packs++;
      const fig = Math.floor(Math.random() * this.N) + 1;
      this.collected.add(fig);
      if (this.collected.size === this.N) {
        this.done = true;
        this._stopAuto();
        break;
      }
    }
    this.updateUI();
  }

  toggleAuto() {
    if (this.done) return;
    if (this.autoInt) {
      this._stopAuto();
      this.updateUI();
    } else {
      this.autoInt = setInterval(() => {
        if (!this.container || this.done) { this._stopAuto(); this.updateUI(); return; }
        this.buyPack(3);
      }, 60);
    }
  }

  render() {
    this.container.innerHTML = `<div id="couponRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('couponRoot');
    if (!root) return;

    const have    = this.collected.size;
    const missing = this.N - have;
    const pct     = (have / this.N * 100).toFixed(0);
    const expected = this._expectedPacks();

    // Figurinhas grid
    const figCards = Array.from({ length: this.N }, (_, i) => {
      const n       = i + 1;
      const hasIt   = this.collected.has(n);
      const col     = ['#f59e0b','#10b981','#38bdf8','#c084fc','#f43f5e','#fb923c','#06b6d4','#84cc16','#ec4899','#8b5cf6'][i % 10];
      return `
        <div style="aspect-ratio:2/3;border-radius:8px;background:${hasIt ? col + '22' : 'rgba(255,255,255,0.03)'};
          border:2px solid ${hasIt ? col : 'rgba(255,255,255,0.08)'};
          display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;
          transition:all 0.2s;">
          <span style="font-size:18px;font-weight:900;color:${hasIt ? col : 'rgba(255,255,255,0.15)'};">${n}</span>
          ${hasIt ? `<span style="font-size:9px;color:${col};font-weight:700;">✓</span>` : ''}
        </div>
      `;
    }).join('');

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card" style="border-color:rgba(192,132,252,0.4);">
          <span class="metric-label">Coleção (N = ${this.N})</span>
          <span class="metric-value tabular-nums" style="color:#c084fc;">${have} / ${this.N}</span>
          <span class="metric-subtext">Esperado: ~${formatNumber(expected)} pacotes</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Pacotes Comprados</span>
          <span class="metric-value tabular-nums">${formatNumber(this.packs)}</span>
          <span class="metric-subtext">${missing} figurinha${missing !== 1 ? 's' : ''} faltando</span>
        </div>
        <div class="metric-card" style="border-color:rgba(${this.done ? '16,185,129' : '100,116,139'},0.35);">
          <span class="metric-label">Progresso</span>
          <span class="metric-value tabular-nums" style="color:${this.done ? '#10b981' : '#94a3b8'};">${pct}%</span>
          <span class="metric-subtext">${this.done ? 'Coleção completa!' : 'Em progresso'}</span>
        </div>
      </div>

      <!-- Seletor de tamanho da coleção -->
      <div style="background:var(--bg-surface);padding:20px 24px;border-radius:var(--radius-lg);border:1px solid var(--border-card);display:flex;flex-direction:column;gap:16px;">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
          <span style="font-size:14px;font-weight:700;color:var(--text-muted);">Tamanho da Coleção:</span>
          ${[5, 10, 20, 50].map(n => `
            <button class="coupon-size-btn btn btn-outline" data-n="${n}"
              style="padding:6px 14px;font-size:13px;${this.N === n ? 'border-color:#c084fc;color:#c084fc;' : ''}">${n} figurinhas</button>
          `).join('')}
        </div>

        <!-- Barra de progresso -->
        <div style="display:flex;flex-direction:column;gap:6px;">
          <div style="height:12px;background:rgba(255,255,255,0.06);border-radius:6px;overflow:hidden;">
            <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#c084fc,#38bdf8);border-radius:6px;transition:width 0.3s ease;"></div>
          </div>
        </div>

        <!-- Grid de figurinhas -->
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:8px;max-width:480px;margin:0 auto;width:100%;">
          ${figCards}
        </div>

        ${this.done ? `
          <div style="text-align:center;padding:14px;border-radius:10px;background:rgba(16,185,129,0.1);border:2px solid #10b981;">
            <div style="font-size:18px;font-weight:900;color:#10b981;">Coleção Completa!</div>
            <div style="font-size:13px;color:#86efac;margin-top:4px;">
              Levou ${formatNumber(this.packs)} pacotes (esperado: ~${formatNumber(expected)})
              ${this.packs > expected * 1.5 ? ' — você teve azar!' : this.packs < expected * 0.7 ? ' — você teve sorte!' : ' — bem próximo da média!'}
            </div>
          </div>
        ` : ''}
      </div>

      <div class="game-controls" style="flex-wrap:wrap;">
        ${!this.done ? `
          <button class="btn btn-primary"  id="btnBuy1">Comprar +1 Pacote</button>
          <button class="btn btn-outline"  id="btnBuy10">Comprar +10</button>
          <button class="btn ${this.autoInt ? 'btn-danger' : 'btn-outline'}" id="btnAutoC">
            ${this.autoInt ? '⏹ Parar' : '▶ Auto Comprar'}
          </button>
        ` : ''}
        <button class="btn btn-danger" id="btnResetCoupon">Reiniciar</button>
      </div>
    `;

    root.querySelectorAll('.coupon-size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.N = parseInt(btn.dataset.n);
        this.reset();
      });
    });

    root.querySelector('#btnBuy1')?.addEventListener('click',      () => this.buyPack(1));
    root.querySelector('#btnBuy10')?.addEventListener('click',     () => this.buyPack(10));
    root.querySelector('#btnAutoC')?.addEventListener('click',     () => this.toggleAuto());
    root.querySelector('#btnResetCoupon')?.addEventListener('click', () => this.reset());
  }

  getTheoremContent() {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <p><strong>O Problema do Colecionador de Cupons:</strong></p>
        <p>Se uma coleção tem N itens diferentes e cada compra traz um item aleatório (com reposição), o número esperado de compras para completar a coleção é:</p>
        <p style="font-family:var(--font-mono);color:var(--accent);">E[T] = N × H_N = N × (1 + 1/2 + 1/3 + ... + 1/N)</p>
        <p>Onde H_N é a série harmônica. Para N = 10 figurinhas, o esperado é ~29 pacotes. Para N = 50, são ~225 pacotes! O custo da última figurinha faltando cresce muito, pois a probabilidade de sorteá-la é apenas 1/N.</p>
      </div>
    `;
  }
}
