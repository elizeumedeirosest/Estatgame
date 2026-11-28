/* Jogo: Tabuleiro de Galton (Distribuição Normal) */
import { BaseGame } from '../../core/base-game.js';
import { formatNumber } from '../../core/math-utils.js';

export class GaltonBoardGame extends BaseGame {
  constructor() {
    super({
      id: 'galton',
      title: 'Tabuleiro de Galton',
      category: 'caos',
      subtitle: 'Bolinhas colidindo em pinos triangulares. O caos individual de cada colisão converge para a elegante Curva Normal de Gauss.'
    });

    this.rows = 10;
    this.bins = new Array(this.rows + 1).fill(0);
    this.totalBalls = 0;
    this.animationId = null;
    this.balls = [];
    this.isRunning = false;
  }

  mount(container) {
    super.mount(container);
    this.initCanvas();
    this.startDropping();
  }

  destroy() {
    this.stopDropping();
    super.destroy();
  }

  initCanvas() {
    const canvas = document.getElementById('galtonCanvas');
    if (!canvas) return;
    this.ctx = canvas.getContext('2d');
    this.renderLoop();
  }

  startDropping() {
    this.isRunning = true;
  }

  stopDropping() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  dropBall() {
    this.balls.push({
      x: 250,
      y: 20,
      row: 0,
      col: 0,
      vy: 2.5,
      active: true
    });
  }

  dropFastBatch(count = 500) {
    for (let i = 0; i < count; i++) {
      let col = 0;
      for (let r = 0; r < this.rows; r++) {
        if (Math.random() < 0.5) col++;
      }
      this.bins[col]++;
      this.totalBalls++;
    }
    this.updateStatsOnly();
  }

  renderLoop() {
    if (!this.container) return;

    const canvas = document.getElementById('galtonCanvas');
    if (!canvas) return;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Desenhar Pinos
    const pinRadius = 3;
    const startY = 40;
    const rowHeight = 22;
    const pinSpacing = 24;

    ctx.fillStyle = '#64748b';
    for (let r = 0; r < this.rows; r++) {
      const pinsInRow = r + 1;
      const rowStartX = 250 - (r * pinSpacing) / 2;
      for (let p = 0; p < pinsInRow; p++) {
        const px = rowStartX + p * pinSpacing;
        const py = startY + r * rowHeight;
        ctx.beginPath();
        ctx.arc(px, py, pinRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Atualizar e desenhar bolinhas em queda
    if (this.isRunning && Math.random() < 0.4) {
      this.dropBall();
    }

    ctx.fillStyle = '#a855f7';
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      b.y += b.vy;

      // Colisão de linha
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

      // Chegou aos cestos
      if (b.y >= startY + this.rows * rowHeight + 10) {
        const binIndex = Math.max(0, Math.min(this.rows, b.col));
        this.bins[binIndex]++;
        this.totalBalls++;
        this.balls.splice(i, 1);
        this.updateStatsOnly();
      }
    }

    // 3. Desenhar Cestos e Histograma inferior
    const binWidth = 24;
    const binStartX = 250 - (this.rows * pinSpacing) / 2;
    const baseY = 340;

    const maxBinVal = Math.max(...this.bins, 20);

    for (let i = 0; i <= this.rows; i++) {
      const bx = binStartX + i * pinSpacing - binWidth / 2;
      const count = this.bins[i];
      const barHeight = (count / maxBinVal) * 80;

      // Barra do histograma
      ctx.fillStyle = 'rgba(168, 85, 247, 0.45)';
      ctx.fillRect(bx + 2, baseY - barHeight, binWidth - 4, barHeight);

      // Divisória do cesto
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx, baseY - 85);
      ctx.lineTo(bx, baseY);
      ctx.stroke();
    }

    this.animationId = requestAnimationFrame(() => this.renderLoop());
  }

  updateStatsOnly() {
    const totalEl = document.getElementById('galtonTotalCount');
    if (totalEl) totalEl.textContent = formatNumber(this.totalBalls);
  }

  render() {
    this.container.innerHTML = `
      <div id="galtonRoot">
        <div class="metrics-row">
          <div class="metric-card">
            <span class="metric-label">Total de Bolinhas no Cesto</span>
            <span class="metric-value tabular-nums" id="galtonTotalCount">${formatNumber(this.totalBalls)}</span>
            <span class="metric-subtext">Cada bolinha faz ${this.rows} escolhas binárias (50/50)</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">Distribuição Esperada</span>
            <span class="metric-value" style="color: var(--cat-caos);">Normal / Gaussiana</span>
            <span class="metric-subtext">Teorema Central do Limite</span>
          </div>
        </div>

        <div class="canvas-wrapper" style="margin: 16px 0;">
          <canvas id="galtonCanvas" width="500" height="360" class="game-canvas"></canvas>
        </div>

        <div class="simulation-bar">
          <span class="sim-info">Controles de Fluxo:</span>
          <div class="sim-actions">
            <button class="btn btn-outline" id="btnGaltonFast">+500 Bolinhas</button>
            <button class="btn btn-outline" id="btnGaltonMega">+5.000 Bolinhas</button>
            <button class="btn btn-danger" id="btnResetGalton">Limpar Cestos</button>
          </div>
        </div>

        ${this.renderInsights(
          'Cada bolinha individual sofre colisões imprevisíveis e caóticas ao bater nos pinos, parecendo que cairão aleatoriamente em qualquer lugar dos cestos.',
          'Quando somamos o efeito cumulativo de pequenas decisões independentes (esquerda ou direita), o <strong>Teorema Central do Limite</strong> garante que o resultado agregado convirja inevitavelmente para a curva normal em formato de sino: a maioria se agrupa no centro e raríssimas chegam aos extremos!'
        )}
      </div>
    `;

    setTimeout(() => {
      this.initCanvas();
      const root = document.getElementById('galtonRoot');
      root?.querySelector('#btnGaltonFast')?.addEventListener('click', () => this.dropFastBatch(500));
      root?.querySelector('#btnGaltonMega')?.addEventListener('click', () => this.dropFastBatch(5000));
      root?.querySelector('#btnResetGalton')?.addEventListener('click', () => {
        this.bins = new Array(this.rows + 1).fill(0);
        this.totalBalls = 0;
        this.balls = [];
        this.updateStatsOnly();
      });
    }, 20);
  }
}
