/* Jogo: Ruína do Jogador - Simulação de apostas até um jogador zerar */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent, formatNumber } from '../../core/math-utils.js';

export class GamblersRuinGame extends BaseGame {
  constructor() {
    super({
      id: 'ruina-jogador',
      title: 'Ruína do Jogador',
      category: 'estrategia',
      subtitle: 'Dois jogadores apostam moedas até que um deles fique sem nada. Quem tem mais capital vence quase sempre.'
    });

    this.capitalA   = 10;
    this.capitalB   = 10;
    this.capA       = 10;
    this.capB       = 10;
    this.rounds     = 0;
    this.phase      = 'setup'; // 'setup' | 'playing' | 'done'
    this.winner     = null;
    this.histA      = [10];
    this.histB      = [10];
    this.autoInt    = null;
  }

  mount(container) {
    super.mount(container);
    this.updateUI();
  }

  destroy() {
    this._stopAuto();
    super.destroy();
  }

  _stopAuto() {
    if (this.autoInt) { clearInterval(this.autoInt); this.autoInt = null; }
  }

  _theoreticalProbA() {
    const total = this.capitalA + this.capitalB;
    return this.capitalA / total;
  }

  startGame() {
    this._stopAuto();
    this.capA   = this.capitalA;
    this.capB   = this.capitalB;
    this.rounds = 0;
    this.winner = null;
    this.histA  = [this.capA];
    this.histB  = [this.capB];
    this.phase  = 'playing';
    this.updateUI();
  }

  playRound(count = 1) {
    if (this.phase !== 'playing') return;
    for (let i = 0; i < count; i++) {
      if (Math.random() < 0.5) {
        this.capA++;
        this.capB--;
      } else {
        this.capA--;
        this.capB++;
      }
      this.rounds++;
      this.histA.push(this.capA);
      this.histB.push(this.capB);
      if (this.capA <= 0) { this.winner = 'B'; this.phase = 'done'; this._stopAuto(); break; }
      if (this.capB <= 0) { this.winner = 'A'; this.phase = 'done'; this._stopAuto(); break; }
    }
    // Keep history to 100 points
    if (this.histA.length > 100) this.histA = this.histA.slice(-100);
    if (this.histB.length > 100) this.histB = this.histB.slice(-100);
    this.updateUI();
  }

  toggleAuto() {
    if (this.phase !== 'playing') return;
    if (this.autoInt) {
      this._stopAuto();
      this.updateUI();
    } else {
      this.autoInt = setInterval(() => {
        if (!this.container || this.phase !== 'playing') { this._stopAuto(); this.updateUI(); return; }
        this.playRound(5);
      }, 80);
    }
  }

  _miniChart(histA, histB, maxCap) {
    const W = 300, H = 80;
    const pts = histA.length;
    if (pts < 2) return '';
    const xs = i => Math.round((i / (pts - 1)) * W);
    const ya = v => Math.round(H - (v / (maxCap * 1.1)) * H);
    const yb = v => Math.round(H - (v / (maxCap * 1.1)) * H);

    const pathA = histA.map((v, i) => `${i === 0 ? 'M' : 'L'}${xs(i)},${ya(v)}`).join(' ');
    const pathB = histB.map((v, i) => `${i === 0 ? 'M' : 'L'}${xs(i)},${yb(v)}`).join(' ');

    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:360px;margin:0 auto;display:block;">
      <path d="${pathA}" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round"/>
      <path d="${pathB}" fill="none" stroke="#f43f5e" stroke-width="2" stroke-linejoin="round"/>
      <line x1="0" y1="${ya(0)}" x2="${W}" y2="${ya(0)}" stroke="rgba(255,255,255,0.1)" stroke-width="1" stroke-dasharray="4,4"/>
    </svg>`;
  }

  render() {
    this.container.innerHTML = `<div id="ruinaRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('ruinaRoot');
    if (!root) return;

    const total  = this.capitalA + this.capitalB;
    const probA  = this._theoreticalProbA();
    const maxCap = total + 2;

    const pctA = this.capA / maxCap * 100;
    const pctB = this.capB / maxCap * 100;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card" style="border-color:rgba(56,189,248,0.4);">
          <span class="metric-label">Probabilidade Teórica (A)</span>
          <span class="metric-value tabular-nums" style="color:#38bdf8;">${formatPercent(probA)}</span>
          <span class="metric-subtext">P(A vencer) = capital_A / total</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Rodadas Jogadas</span>
          <span class="metric-value tabular-nums">${formatNumber(this.rounds)}</span>
          <span class="metric-subtext">Capital total: ${formatNumber(total)} moedas</span>
        </div>
        <div class="metric-card" style="border-color:rgba(239,68,68,0.4);">
          <span class="metric-label">Probabilidade (B)</span>
          <span class="metric-value tabular-nums" style="color:#f43f5e;">${formatPercent(1 - probA)}</span>
          <span class="metric-subtext">P(B vencer) = capital_B / total</span>
        </div>
      </div>

      ${this.phase === 'setup' ? `
        <!-- Configuração inicial -->
        <div style="background:var(--bg-surface);padding:28px 24px;border-radius:var(--radius-lg);border:1px solid var(--border-card);display:flex;flex-direction:column;gap:20px;">
          <span style="font-size:15px;font-weight:800;color:var(--text-white);">Configure os Capitais Iniciais</span>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
            <div style="display:flex;flex-direction:column;gap:8px;">
              <label style="font-size:13px;font-weight:700;color:#38bdf8;">Jogador A: ${this.capitalA} moedas</label>
              <input type="range" id="sliderA" min="1" max="30" value="${this.capitalA}"
                style="accent-color:#38bdf8;width:100%;"/>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <label style="font-size:13px;font-weight:700;color:#f43f5e;">Jogador B: ${this.capitalB} moedas</label>
              <input type="range" id="sliderB" min="1" max="30" value="${this.capitalB}"
                style="accent-color:#f43f5e;width:100%;"/>
            </div>
          </div>

          <div style="padding:12px 16px;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid var(--border-subtle);font-size:14px;">
            <strong>Probabilidade de A vencer:</strong>
            <span style="color:#38bdf8;font-weight:800;"> ${formatPercent(probA)}</span>
            &nbsp;&nbsp;
            <strong>Probabilidade de B vencer:</strong>
            <span style="color:#f43f5e;font-weight:800;"> ${formatPercent(1 - probA)}</span>
          </div>

          <button class="btn btn-primary" id="btnStartRuin">Iniciar Jogo</button>
        </div>
      ` : `
        <!-- Jogo em andamento ou resultado -->
        <div style="background:var(--bg-surface);padding:24px;border-radius:var(--radius-lg);border:1px solid var(--border-card);display:flex;flex-direction:column;gap:16px;">
          <!-- Barras de capital -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
            <div style="display:flex;flex-direction:column;gap:6px;">
              <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;">
                <span style="color:#38bdf8;">Jogador A</span>
                <span style="color:#38bdf8;">${this.capA} moedas</span>
              </div>
              <div style="height:36px;background:rgba(255,255,255,0.05);border-radius:6px;overflow:hidden;">
                <div style="height:100%;width:${Math.max(0, pctA)}%;background:#38bdf8;border-radius:6px;transition:width 0.2s;display:flex;align-items:center;padding-left:8px;">
                  <span style="font-size:12px;font-weight:800;color:#0f172a;">${this.capA > 0 ? this.capA : ''}</span>
                </div>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;">
                <span style="color:#f43f5e;">Jogador B</span>
                <span style="color:#f43f5e;">${this.capB} moedas</span>
              </div>
              <div style="height:36px;background:rgba(255,255,255,0.05);border-radius:6px;overflow:hidden;">
                <div style="height:100%;width:${Math.max(0, pctB)}%;background:#f43f5e;border-radius:6px;transition:width 0.2s;display:flex;align-items:center;padding-left:8px;">
                  <span style="font-size:12px;font-weight:800;color:#fff;">${this.capB > 0 ? this.capB : ''}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Gráfico de evolução -->
          ${this._miniChart(this.histA, this.histB, maxCap)}
          <div style="display:flex;gap:16px;font-size:12px;font-weight:700;justify-content:center;">
            <span style="color:#38bdf8;">— Jogador A</span>
            <span style="color:#f43f5e;">— Jogador B</span>
          </div>

          ${this.phase === 'done' ? `
            <div style="text-align:center;padding:14px;border-radius:10px;background:rgba(${this.winner === 'A' ? '56,189,248' : '239,68,68'},0.1);border:2px solid ${this.winner === 'A' ? '#38bdf8' : '#f43f5e'};">
              <div style="font-size:20px;font-weight:900;color:${this.winner === 'A' ? '#38bdf8' : '#f43f5e'};">
                Jogador ${this.winner} venceu após ${formatNumber(this.rounds)} rodadas!
              </div>
            </div>
          ` : ''}
        </div>

        <div class="game-controls" style="flex-wrap:wrap;">
          ${this.phase === 'playing' ? `
            <button class="btn btn-primary"  id="btnPlay1">+1 Rodada</button>
            <button class="btn btn-outline"  id="btnPlay10">+10 Rodadas</button>
            <button class="btn ${this.autoInt ? 'btn-danger' : 'btn-outline'}" id="btnAutoR">
              ${this.autoInt ? '⏹ Parar' : '▶ Auto'}
            </button>
          ` : ''}
          <button class="btn btn-danger" id="btnResetRuin">Reiniciar</button>
        </div>
      `}
    `;

    root.querySelector('#sliderA')?.addEventListener('input', (e) => {
      this.capitalA = parseInt(e.target.value);
      this.updateUI();
    });
    root.querySelector('#sliderB')?.addEventListener('input', (e) => {
      this.capitalB = parseInt(e.target.value);
      this.updateUI();
    });
    root.querySelector('#btnStartRuin')?.addEventListener('click', () => this.startGame());
    root.querySelector('#btnPlay1')?.addEventListener('click',     () => this.playRound(1));
    root.querySelector('#btnPlay10')?.addEventListener('click',    () => this.playRound(10));
    root.querySelector('#btnAutoR')?.addEventListener('click',     () => this.toggleAuto());
    root.querySelector('#btnResetRuin')?.addEventListener('click', () => {
      this.phase = 'setup'; this.capA = this.capitalA; this.capB = this.capitalB;
      this.rounds = 0; this.winner = null; this.histA = [this.capA]; this.histB = [this.capB];
      this._stopAuto();
      this.updateUI();
    });
  }

  getTheoremContent() {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <p><strong>O Problema da Ruína do Jogador (Gambler's Ruin):</strong></p>
        <p>Dois jogadores apostam 1 moeda por rodada com probabilidade 50/50. A probabilidade de o Jogador A (com capital A) vencer contra B (com capital B) é simplesmente:</p>
        <p style="font-family:var(--font-mono);color:var(--accent);">P(A vencer) = capital_A / (capital_A + capital_B)</p>
        <p>Esta é uma consequência profunda: mesmo em um jogo justo (50/50), quem começa com mais capital tem uma vantagem proporcional. Um jogador com 10 moedas contra um cassino com 10.000 tem apenas 0.1% de chance de "quebrar o banco".</p>
        <p>Este resultado demonstra por que cassinos sempre vencem no longo prazo: capital infinito (ou muito maior) é uma vantagem matemática incontornável!</p>
      </div>
    `;
  }
}
