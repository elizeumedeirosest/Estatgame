/* Jogo: Tabuleiro de Galton - Canvas com seletor de quantidade de bolinhas */
import { BaseGame } from '../../core/base-game.js';
import { formatNumber } from '../../core/math-utils.js';

export class GaltonBoardGame extends BaseGame {
  constructor() {
    super({
      id: 'galton',
      title: 'Tabuleiro de Galton',
      category: 'caos',
      subtitle: 'Bolinhas caindo entre pinos. O caos das colisões individuais converge para a Curva Normal de Gauss.'
    });

    this.rows        = 9;
    this.bins        = new Array(this.rows + 1).fill(0);
    this.totalBalls  = 0;
    this.animationId = null;
    this.balls       = [];
    this.dropTimers  = [];
    this.dropAmount  = 10;
  }

  mount(container) {
    super.mount(container);
    this.initCanvas();
  }

  destroy() {
    this.dropTimers.forEach(t => clearTimeout(t));
    this.dropTimers = [];
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    super.destroy();
  }

  initCanvas() {
    const canvas = document.getElementById('galtonCanvas');
    if (!canvas) return;
    this.ctx = canvas.getContext('2d');
    if (!this.animationId) {
      this.loop();
    }
  }

  dropBall() {
    this.balls.push({ x: 240, y: 15, row: 0, col: 0, vy: 2.8 });
  }

  dropBatch(n) {
    const count = n || this.dropAmount;
    const animated = Math.min(count, 15);
    const instant  = count - animated;

    for (let i = 0; i < animated; i++) {
      if (i === 0) {
        this.dropBall();
      } else {
        const timer = setTimeout(() => {
          if (this.container) this.dropBall();
        }, i * 55);
        this.dropTimers.push(timer);
      }
    }

    for (let i = 0; i < instant; i++) {
      let col = 0;
      for (let r = 0; r < this.rows; r++) {
        if (Math.random() < 0.5) col++;
      }
      this.bins[col]++;
      this.totalBalls++;
    }
    if (instant > 0) this.updateStats();
  }

  loop() {
    if (!this.container) return;
    const canvas = document.getElementById('galtonCanvas');
    if (!canvas) return;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const pinRadius  = 3.5;
    const startY     = 35;
    const rowHeight  = 22;
    const pinSpacing = 26;
    const centerX    = canvas.width / 2;

    ctx.fillStyle = '#475569';
    for (let r = 0; r < this.rows; r++) {
      const pinsInRow = r + 1;
      const rowStartX = centerX - (r * pinSpacing) / 2;
      for (let p = 0; p < pinsInRow; p++) {
        const px = rowStartX + p * pinSpacing;
        const py = startY + r * rowHeight;
        ctx.beginPath();
        ctx.arc(px, py, pinRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = '#a855f7';
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      b.y += b.vy;
      const currentRow = Math.floor((b.y - startY) / rowHeight);
      if (currentRow > b.row && currentRow < this.rows) {
        b.row = currentRow;
        const step = Math.random() < 0.5 ? -1 : 1;
        b.x += step * (pinSpacing / 2);
        if (step > 0) b.col++;
      }
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
      ctx.fill();

      if (b.y >= startY + this.rows * rowHeight + 10) {
        const binIndex = Math.max(0, Math.min(this.rows, b.col));
        this.bins[binIndex]++;
        this.totalBalls++;
        this.balls.splice(i, 1);
        this.updateStats();
      }
    }

    const binWidth  = 26;
    const binStartX = centerX - (this.rows * pinSpacing) / 2;
    const baseY     = 320;
    const maxVal    = Math.max(...this.bins, 15);

    for (let i = 0; i <= this.rows; i++) {
      const bx    = binStartX + i * pinSpacing - binWidth / 2;
      const count = this.bins[i];
      const h     = (count / maxVal) * 85;

      ctx.fillStyle = 'rgba(168,85,247,0.4)';
      ctx.fillRect(bx + 2, baseY - h, binWidth - 4, h);

      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.moveTo(bx, baseY - 90);
      ctx.lineTo(bx, baseY);
      ctx.stroke();
    }

    this.animationId = requestAnimationFrame(() => this.loop());
  }

  updateStats() {
    const el = document.getElementById('galtonTotal');
    if (el) el.textContent = formatNumber(this.totalBalls);
  }

  render() {
    this.container.innerHTML = `
      <div id="galtonRoot">
        <div class="metrics-row">
          <div class="metric-card">
            <span class="metric-label">Total de Bolinhas</span>
            <span class="metric-value tabular-nums" id="galtonTotal">${formatNumber(this.totalBalls)}</span>
            <span class="metric-subtext">Cada colisão: 50% esquerda / 50% direita</span>
          </div>
          <div class="metric-card" style="border-color:rgba(168,85,247,0.3);">
            <span class="metric-label">Distribuição Final</span>
            <span class="metric-value" style="color:#a855f7;">Curva Normal (Sino)</span>
            <span class="metric-subtext">Teorema Central do Limite</span>
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0;">
          <span style="font-size:13px;font-weight:700;color:var(--text-muted);">Soltar:</span>
          ${[1, 10, 50, 100].map(n => `
            <button class="galton-qty-btn btn btn-outline" data-qty="${n}"
              style="padding:6px 14px;font-size:13px;">${n} bolinha${n > 1 ? 's' : ''}</button>
          `).join('')}
        </div>

        <div class="canvas-container" style="margin:16px 0;">
          <canvas id="galtonCanvas" width="480" height="340" class="game-canvas"></canvas>
        </div>

        <div class="game-controls">
          <button class="btn btn-primary" id="btnDropSelected">Soltar Bolinhas</button>
          <button class="btn btn-outline"  id="btnResetGalton">Limpar</button>
        </div>
      </div>
    `;

    const updateQtyBtns = () => {
      document.getElementById('galtonRoot')?.querySelectorAll('.galton-qty-btn').forEach(btn => {
        const qty = parseInt(btn.dataset.qty);
        btn.style.borderColor = qty === this.dropAmount ? '#a855f7' : '';
        btn.style.color       = qty === this.dropAmount ? '#a855f7' : '';
      });
    };

    setTimeout(() => {
      this.initCanvas();
      const root = document.getElementById('galtonRoot');
      root?.querySelectorAll('.galton-qty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          this.dropAmount = parseInt(btn.dataset.qty);
          updateQtyBtns();
        });
      });
      updateQtyBtns();
      root?.querySelector('#btnDropSelected')?.addEventListener('click', () => this.dropBatch());
      root?.querySelector('#btnResetGalton')?.addEventListener('click',  () => {
        this.dropTimers.forEach(t => clearTimeout(t));
        this.dropTimers = [];
        this.bins       = new Array(this.rows + 1).fill(0);
        this.totalBalls = 0;
        this.balls      = [];
        this.updateStats();
      });
    }, 20);
  }

  getTheoremContent() {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <p><strong>Teorema Central do Limite & Distribuição Binomial:</strong></p>
        <p>Criado por Sir Francis Galton em 1889 (a famosa <em>Bean Machine</em> ou Quincunx), este aparelho prova fisicamente como o caos de eventos aleatórios individuais se transforma em ordem rigorosa.</p>
        <p>Ao atingir cada pino, a bolinha tem 50% de chance de ir para a esquerda (0) e 50% para a direita (1). A posição final é a <strong>soma de <code>N</code> variáveis aleatórias independentes</strong>: uma distribuição Binomial <code>B(N, 0.5)</code>.</p>
        <p>Pelo Teorema Central do Limite, conforme o número de linhas e de bolinhas cresce, a distribuição discreta converge perfeitamente para a <strong>Curva Normal Gaussiana contínua</strong>:</p>
        <p style="font-family:var(--font-mono);color:var(--accent-gold);">f(x) = (1 / (σ √(2π))) × e^(-(x - μ)² / (2σ²))</p>
      </div>
    `;
  }
}
