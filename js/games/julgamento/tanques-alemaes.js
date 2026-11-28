/* Jogo: Problema dos Tanques Alemães - Estimação por número de série */
import { BaseGame } from '../../core/base-game.js';
import { formatNumber } from '../../core/math-utils.js';

export class GermanTankGame extends BaseGame {
  constructor() {
    super({
      id: 'tanques-alemaes',
      title: 'Tanques Alemães',
      category: 'julgamento',
      subtitle: 'Você captura tanques e observa seus números de série. Quantos existem ao total?'
    });

    this.totalReal  = 0; // desconhecido para o jogador
    this.observed   = []; // números de série capturados
    this.phase      = 'setup'; // 'setup' | 'capture' | 'guess'
    this.playerGuess = null;
    this.revealed   = false;
  }

  mount(container) {
    super.mount(container);
    this.reset();
  }

  reset() {
    this.totalReal   = Math.floor(Math.random() * 450) + 50; // 50 a 500
    this.observed    = [];
    this.phase       = 'capture';
    this.playerGuess = null;
    this.revealed    = false;
    this.updateUI();
  }

  capture() {
    if (this.phase !== 'capture') return;
    // Sorteia um número de série único
    const pool = Array.from({ length: this.totalReal }, (_, i) => i + 1)
      .filter(n => !this.observed.includes(n));
    if (pool.length === 0) return;
    const idx = Math.floor(Math.random() * pool.length);
    this.observed.push(pool[idx]);
    this.updateUI();
  }

  _mleEstimate() {
    if (this.observed.length === 0) return 0;
    const m = Math.max(...this.observed);
    const k = this.observed.length;
    return Math.round(m + m / k - 1);
  }

  makeGuess() {
    this.playerGuess = this._mleEstimate();
    this.phase       = 'guess';
    this.updateUI();
  }

  reveal() {
    this.revealed = true;
    this.updateUI();
  }

  _tankSvg(serialNumber, highlighted = false) {
    return `
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;">
        <svg viewBox="0 0 48 32" width="72" height="48" xmlns="http://www.w3.org/2000/svg">
          <!-- Esteira esquerda/direita -->
          <rect x="0"  y="20" width="48" height="10" rx="5" fill="#374151"/>
          <rect x="2"  y="22" width="8"  height="6"  rx="3" fill="#4b5563"/>
          <rect x="20" y="22" width="8"  height="6"  rx="3" fill="#4b5563"/>
          <rect x="38" y="22" width="8"  height="6"  rx="3" fill="#4b5563"/>
          <!-- Corpo -->
          <rect x="4"  y="12" width="40" height="12" rx="2" fill="${highlighted ? '#4a7c59' : '#374151'}"/>
          <rect x="6"  y="14" width="36" height="8"  rx="1" fill="${highlighted ? '#5a9e6f' : '#4b5563'}"/>
          <!-- Torre -->
          <rect x="12" y="6" width="24" height="10" rx="3" fill="${highlighted ? '#3d6b4a' : '#1f2937'}"/>
          <!-- Canhao -->
          <rect x="32" y="8" width="16" height="4" rx="2" fill="#374151"/>
          <!-- Numero de serie -->
          <text x="24" y="22" text-anchor="middle" font-size="5" font-weight="900"
            fill="${highlighted ? '#d1fae5' : '#94a3b8'}" font-family="monospace">#${serialNumber}</text>
        </svg>
      </div>
    `;
  }

  render() {
    this.container.innerHTML = `<div id="tankRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('tankRoot');
    if (!root) return;

    const k    = this.observed.length;
    const m    = k > 0 ? Math.max(...this.observed) : 0;
    const mle  = this._mleEstimate();
    const error = this.revealed ? Math.abs(mle - this.totalReal) : null;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Tanques Capturados</span>
          <span class="metric-value tabular-nums">${k}</span>
          <span class="metric-subtext">Maior número de série: ${k > 0 ? m : '?'}</span>
        </div>
        <div class="metric-card" style="border-color:rgba(56,189,248,0.4);">
          <span class="metric-label">Estimativa MLE</span>
          <span class="metric-value tabular-nums" style="color:#38bdf8;">${k >= 2 ? formatNumber(mle) : '...'}</span>
          <span class="metric-subtext">${k >= 2 ? `M + M/k - 1 = ${m} + ${m}/${k} - 1` : 'Capture ao menos 2 tanques'}</span>
        </div>
        ${this.revealed ? `
          <div class="metric-card" style="border-color:rgba(${error < 20 ? '16,185,129' : '239,68,68'},0.4);">
            <span class="metric-label">Total Real</span>
            <span class="metric-value tabular-nums" style="color:${error < 20 ? '#10b981' : '#f43f5e'};">${formatNumber(this.totalReal)}</span>
            <span class="metric-subtext">Erro da estimativa: ${formatNumber(error)} tanques (${Math.round(error/this.totalReal*100)}%)</span>
          </div>
        ` : `
          <div class="metric-card">
            <span class="metric-label">Total Real (Desconhecido)</span>
            <span class="metric-value" style="color:var(--text-muted);">???</span>
            <span class="metric-subtext">O inimigo não revela isso</span>
          </div>
        `}
      </div>

      <!-- Arena visual -->
      <div style="background:var(--bg-surface);padding:24px;border-radius:var(--radius-lg);border:1px solid var(--border-card);display:flex;flex-direction:column;gap:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:15px;font-weight:800;color:var(--text-white);">
            ${this.phase === 'capture' ? 'Capture os Tanques' : 'Resultado da Estimativa'}
          </span>
          ${k >= 2 && this.phase === 'capture' ? `
            <div style="padding:8px 14px;border-radius:8px;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.3);font-size:13px;font-weight:700;color:#38bdf8;">
              Estimativa atual: ${formatNumber(mle)}
            </div>
          ` : ''}
        </div>

        <!-- Grid de tanques capturados -->
        ${k > 0 ? `
          <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;">
            ${this.observed.sort((a,b) => a - b).map(n => this._tankSvg(n, n === m)).join('')}
          </div>
        ` : `
          <div style="text-align:center;padding:32px;color:var(--text-muted);font-size:14px;">
            Nenhum tanque capturado ainda. Pressione o botão para capturar.
          </div>
        `}

        <!-- Fórmula explicativa -->
        ${k >= 2 ? `
          <div style="padding:12px 16px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid var(--border-subtle);font-size:13px;">
            <strong>Fórmula MLE (Máxima Verossimilhança):</strong><br/>
            Estimativa = M + M/k - 1 = ${m} + ${m}/${k} - 1 = <strong style="color:#38bdf8;">${mle}</strong>
            &nbsp;&nbsp;<span style="color:var(--text-muted);">(M = máximo, k = amostras)</span>
          </div>
        ` : ''}

        ${this.revealed ? `
          <div style="text-align:center;padding:14px;border-radius:10px;background:rgba(${error < 20 ? '16,185,129' : '234,179,8'},0.08);border:2px solid ${error < 20 ? '#10b981' : '#d97706'};">
            <div style="font-size:16px;font-weight:900;color:${error < 20 ? '#10b981' : '#d97706'};">
              ${error < 20 ? 'Estimativa Excelente!' : error < 50 ? 'Boa Estimativa!' : 'Estimativa com Margem de Erro.'}
            </div>
            <div style="font-size:13px;color:var(--text-muted);margin-top:4px;">
              Estimado: ${formatNumber(mle)} | Real: ${formatNumber(this.totalReal)} | Erro: ${formatNumber(error)} tanques
            </div>
          </div>
        ` : ''}
      </div>

      <div class="game-controls" style="flex-wrap:wrap;">
        ${this.phase === 'capture' ? `
          <button class="btn btn-primary"  id="btnCapture">Capturar Tanque</button>
          ${k >= 2 ? `<button class="btn btn-outline" id="btnGuess">Fazer Estimativa Final</button>` : ''}
        ` : ''}
        ${this.phase === 'guess' && !this.revealed ? `
          <button class="btn btn-primary" id="btnReveal">Revelar Total Real</button>
        ` : ''}
        <button class="btn btn-danger" id="btnResetTank">Nova Missão</button>
      </div>
    `;

    root.querySelector('#btnCapture')?.addEventListener('click',  () => this.capture());
    root.querySelector('#btnGuess')?.addEventListener('click',    () => this.makeGuess());
    root.querySelector('#btnReveal')?.addEventListener('click',   () => this.reveal());
    root.querySelector('#btnResetTank')?.addEventListener('click', () => this.reset());
  }

  getTheoremContent() {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <p><strong>O Problema dos Tanques Alemães (German Tank Problem):</strong></p>
        <p>Durante a 2ª Guerra Mundial, os Aliados precisavam estimar a produção de tanques alemães Panzer. Em vez de contar tanques em batalha, estatísticos analisaram os números de série capturados.</p>
        <p>O estimador de Máxima Verossimilhança (MLE) para o total N, dado k amostras e o máximo observado M, é:</p>
        <p style="font-family:var(--font-mono);color:var(--accent);">N_estimado = M + M/k - 1</p>
        <p>Esta fórmula provou ser incrivelmente precisa. As estimativas estatísticas (270 tanques/mês) eram muito mais acuradas do que as de inteligência militar convencional (1.400/mês). O método foi confirmado após a guerra ao confrontar os documentos reais de produção alemã!</p>
      </div>
    `;
  }
}
