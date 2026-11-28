/* Jogo: Loteria - Escolha 6 números e veja sua probabilidade real */
import { BaseGame } from '../../core/base-game.js';

export class LotteryGame extends BaseGame {
  constructor() {
    super({
      id: 'loteria',
      title: 'Loteria',
      category: 'sorte',
      subtitle: 'Escolha 6 números de 1 a 60 e veja a chance real de ganhar na mega-sena.'
    });

    this.selected  = new Set();
    this.drawn     = [];
    this.phase     = 'pick'; // 'pick' | 'result'
    this.TOTAL     = 60;
    this.PICK      = 6;
    this.COMBOS    = this._comb(60, 6); // 50.063.860
  }

  _comb(n, k) {
    let r = 1;
    for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1);
    return Math.round(r);
  }

  _fmt(n) {
    return n.toLocaleString('pt-BR');
  }

  _draw() {
    const pool = Array.from({ length: this.TOTAL }, (_, i) => i + 1);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, this.PICK).sort((a, b) => a - b);
  }

  mount(container) {
    super.mount(container);
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="lotteryRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('lotteryRoot');
    if (!root) return;

    const sel = [...this.selected].sort((a, b) => a - b);
    const hits = this.phase === 'result'
      ? sel.filter(n => this.drawn.includes(n)).length
      : 0;

    const hitPrize = {
      6: { label: '6 acertos (Sena)', prob: this._comb(6,6) * this._comb(54,0), prize: '🏆 Prêmio máximo!' },
      5: { label: '5 acertos (Quina)', prob: this._comb(6,5) * this._comb(54,1), prize: '🥈 Quina' },
      4: { label: '4 acertos (Quadra)', prob: this._comb(6,4) * this._comb(54,2), prize: '🥉 Quadra' },
    };

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card" style="border-color:rgba(234,179,8,0.4);">
          <span class="metric-label">Chance de Acertar a Sena</span>
          <span class="metric-value tabular-nums" style="color:#fbbf24;">1 em ${this._fmt(this.COMBOS)}</span>
          <span class="metric-subtext">Probabilidade: ${(1/this.COMBOS * 100).toExponential(2)}%</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Números Selecionados</span>
          <span class="metric-value tabular-nums" style="color:var(--accent);">${this.selected.size} / ${this.PICK}</span>
          <span class="metric-subtext">${this.PICK - this.selected.size > 0 ? `Faltam ${this.PICK - this.selected.size}` : 'Pronto para sortear!'}</span>
        </div>
        ${this.phase === 'result' ? `
          <div class="metric-card" style="border-color:rgba(${hits >= 4 ? '16,185,129' : '239,68,68'},0.4);">
            <span class="metric-label">Resultado</span>
            <span class="metric-value tabular-nums" style="color:${hits >= 4 ? '#10b981' : '#f43f5e'};">${hits} acerto${hits !== 1 ? 's' : ''}</span>
            <span class="metric-subtext">${hitPrize[hits]?.prize || 'Sem prêmio desta vez.'}</span>
          </div>
        ` : ''}
      </div>

      <!-- Grade de números -->
      <div style="background:var(--bg-surface);padding:24px;border-radius:var(--radius-lg);border:1px solid var(--border-card);display:flex;flex-direction:column;gap:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span style="font-size:15px;font-weight:800;color:var(--text-white);">
            ${this.phase === 'pick' ? 'Escolha seus 6 números' : 'Resultado do Sorteio'}
          </span>
          ${this.phase === 'result' ? `
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${this.drawn.map(n => `
                <span style="width:36px;height:36px;border-radius:50%;background:#1d4ed8;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;border:2px solid ${sel.includes(n) ? '#fbbf24' : '#3b82f6'};">
                  ${n}
                </span>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div style="display:grid;grid-template-columns:repeat(10,1fr);gap:6px;max-width:480px;margin:0 auto;">
          ${Array.from({ length: this.TOTAL }, (_, i) => i + 1).map(n => {
            const isSel  = this.selected.has(n);
            const isHit  = this.phase === 'result' && this.drawn.includes(n) && isSel;
            const isDraw = this.phase === 'result' && this.drawn.includes(n) && !isSel;
            let bg = 'rgba(255,255,255,0.05)';
            let border = 'transparent';
            let color = 'var(--text-muted)';
            if (isHit)   { bg = '#854d0e'; border = '#fbbf24'; color = '#fbbf24'; }
            else if (isDraw) { bg = '#1e3a5f'; border = '#3b82f6'; color = '#93c5fd'; }
            else if (isSel)  { bg = '#713f12'; border = '#d97706'; color = '#fbbf24'; }
            return `<button data-n="${n}" class="lottery-num"
              style="aspect-ratio:1;border-radius:50%;background:${bg};border:2px solid ${border};color:${color};font-size:12px;font-weight:800;cursor:pointer;transition:all 0.15s;">
              ${n}
            </button>`;
          }).join('')}
        </div>

        <div class="game-controls">
          ${this.phase === 'pick' ? `
            <button class="btn btn-primary" id="btnDraw" ${this.selected.size < this.PICK ? 'disabled' : ''} style="${this.selected.size < this.PICK ? 'opacity:0.4;cursor:not-allowed;' : ''}">
              Realizar Sorteio
            </button>
            <button class="btn btn-outline" id="btnRandom">Escolha Aleatória</button>
            <button class="btn btn-danger"  id="btnClear">Limpar</button>
          ` : `
            <button class="btn btn-primary" id="btnNewLottery">Novo Jogo</button>
          `}
        </div>
      </div>

      <!-- Probabilidades comparadas -->
      <div style="background:var(--bg-surface);padding:20px 24px;border-radius:var(--radius-lg);border:1px solid var(--border-card);display:flex;flex-direction:column;gap:10px;">
        <span style="font-size:14px;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.08em;">Comparações de Probabilidade</span>
        ${[
          { label: 'Acertar a Sena (6/60)', prob: 1/50063860, color: '#ef4444' },
          { label: 'Ser atingido por raio (anual)', prob: 1/1222000, color: '#f59e0b' },
          { label: 'Dar cara 25x seguidas', prob: 1/33554432, color: '#8b5cf6' },
          { label: 'Acertar a Quadra (4/60)', prob: this._comb(6,4)*this._comb(54,2)/this.COMBOS, color: '#10b981' },
        ].map(item => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;">
            <span style="color:var(--text-body);">${item.label}</span>
            <span style="color:${item.color};font-weight:800;font-family:monospace;">
              ${item.prob < 0.0001 ? `1 em ${this._fmt(Math.round(1/item.prob))}` : `${(item.prob*100).toFixed(2)}%`}
            </span>
          </div>
        `).join('')}
      </div>
    `;

    // Interações
    root.querySelectorAll('.lottery-num').forEach(btn => {
      if (this.phase !== 'pick') return;
      btn.addEventListener('click', () => {
        const n = parseInt(btn.dataset.n);
        if (this.selected.has(n)) {
          this.selected.delete(n);
        } else if (this.selected.size < this.PICK) {
          this.selected.add(n);
        }
        this.updateUI();
      });
    });

    root.querySelector('#btnDraw')?.addEventListener('click', () => {
      this.drawn = this._draw();
      this.phase = 'result';
      this.updateUI();
    });

    root.querySelector('#btnRandom')?.addEventListener('click', () => {
      this.selected.clear();
      const pool = Array.from({ length: this.TOTAL }, (_, i) => i + 1);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      pool.slice(0, this.PICK).forEach(n => this.selected.add(n));
      this.updateUI();
    });

    root.querySelector('#btnClear')?.addEventListener('click', () => {
      this.selected.clear();
      this.updateUI();
    });

    root.querySelector('#btnNewLottery')?.addEventListener('click', () => {
      this.selected.clear();
      this.drawn = [];
      this.phase = 'pick';
      this.updateUI();
    });
  }

  getTheoremContent() {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <p><strong>Combinatória e Probabilidade Clássica:</strong></p>
        <p>A probabilidade de acertar a sena (6 números corretos de 60) é calculada pela combinação C(60, 6):</p>
        <p style="font-family:var(--font-mono);color:var(--accent);">C(60, 6) = 60! / (6! × 54!) = 50.063.860</p>
        <p>Ou seja, apenas 1 combinação em mais de 50 milhões é a vencedora. Se você jogasse um bilhete por semana, estatisticamente levaria mais de 960 mil anos para ganhar!</p>
        <p>Mesmo assim, o prêmio acumulado atrai milhões de jogadores, ilustrando perfeitamente como a esperança matemática e o viés cognitivo superam o raciocínio estatístico racional.</p>
      </div>
    `;
  }
}
