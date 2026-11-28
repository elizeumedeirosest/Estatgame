/* Jogo: Dilema dos Prisioneiros - Visual com pixel art e grade de prisão */
import { BaseGame } from '../../core/base-game.js';

export class PrisonersDilemmaGame extends BaseGame {
  constructor() {
    super({
      id: 'dilema-prisioneiros',
      title: 'Dilema dos Prisioneiros',
      category: 'estrategia',
      subtitle: 'Cooperar ou Trair? Descubra o Equilíbrio de Nash e a eficácia de Olho por Olho.'
    });

    this.round            = 0;
    this.history          = [];
    this.scores           = { player: 0, opponent: 0 };
    this.opponentStrategy = 'tit-for-tat';
  }

  mount(container) {
    super.mount(container);
    this.reset();
  }

  reset() {
    this.round   = 0;
    this.history = [];
    this.scores  = { player: 0, opponent: 0 };
    this.updateUI();
  }

  getOpponentMove() {
    if (this.opponentStrategy === 'always-defect')    return 'defect';
    if (this.opponentStrategy === 'always-cooperate') return 'cooperate';
    if (this.opponentStrategy === 'random')           return Math.random() < 0.5 ? 'cooperate' : 'defect';
    if (this.history.length === 0) return 'cooperate';
    return this.history[0].player; // tit-for-tat
  }

  playMove(playerMove) {
    const oppMove = this.getOpponentMove();
    let pPts = 0, oPts = 0;

    if (playerMove === 'cooperate' && oppMove === 'cooperate') { pPts = 3; oPts = 3; }
    else if (playerMove === 'defect'    && oppMove === 'cooperate') { pPts = 5; oPts = 0; }
    else if (playerMove === 'cooperate' && oppMove === 'defect')    { pPts = 0; oPts = 5; }
    else { pPts = 1; oPts = 1; }

    this.round++;
    this.scores.player   += pPts;
    this.scores.opponent += oPts;
    this.history.unshift({ round: this.round, player: playerMove, opp: oppMove, pPts, oPts });
    this.updateUI();
  }

  _prisonerSvg(color = '#38bdf8') {
    return `<svg viewBox="0 0 16 20" width="52" height="65" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="1" width="6" height="6" fill="#f5d0a9"/>
      <rect x="6" y="3" width="1" height="1" fill="#0f172a"/>
      <rect x="9" y="3" width="1" height="1" fill="#0f172a"/>
      <rect x="7" y="5" width="2" height="1" fill="#e07b7b"/>
      <rect x="5" y="1" width="6" height="2" fill="#1e293b"/>
      <rect x="4" y="7" width="8" height="8" fill="${color}"/>
      <rect x="4" y="8" width="8" height="1" fill="rgba(0,0,0,0.3)"/>
      <rect x="4" y="10" width="8" height="1" fill="rgba(0,0,0,0.3)"/>
      <rect x="4" y="12" width="8" height="1" fill="rgba(0,0,0,0.3)"/>
      <rect x="2" y="7" width="2" height="5" fill="${color}"/>
      <rect x="12" y="7" width="2" height="5" fill="${color}"/>
      <rect x="2" y="12" width="2" height="2" fill="#f5d0a9"/>
      <rect x="12" y="12" width="2" height="2" fill="#f5d0a9"/>
      <rect x="5" y="15" width="2" height="4" fill="${color}"/>
      <rect x="9" y="15" width="2" height="4" fill="${color}"/>
      <rect x="4" y="18" width="3" height="2" fill="#1e293b"/>
      <rect x="9" y="18" width="3" height="2" fill="#1e293b"/>
    </svg>`;
  }

  _barsSvg() {
    return `<svg viewBox="0 0 60 80" width="40" height="53" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="0"  y="0" width="4" height="80" fill="#334155"/>
      <rect x="14" y="0" width="4" height="80" fill="#334155"/>
      <rect x="28" y="0" width="4" height="80" fill="#334155"/>
      <rect x="42" y="0" width="4" height="80" fill="#334155"/>
      <rect x="56" y="0" width="4" height="80" fill="#334155"/>
    </svg>`;
  }

  render() {
    this.container.innerHTML = `<div id="dilemmaRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('dilemmaRoot');
    if (!root) return;

    const { scores, round, opponentStrategy, history } = this;
    const stratLabel = {
      'tit-for-tat': 'Olho por Olho',
      'always-defect': 'Sempre Trair',
      'always-cooperate': 'Sempre Cooperar',
      'random': 'Aleatório'
    };

    const lastOppMove = history.length ? history[0].opp : null;
    const oppColor    = lastOppMove === 'cooperate' ? '#10b981' : lastOppMove === 'defect' ? '#ef4444' : '#94a3b8';

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Sua Pontuação</span>
          <span class="metric-value tabular-nums" style="color:#38bdf8;">${scores.player} pts</span>
          <span class="metric-subtext">Média: ${round ? (scores.player / round).toFixed(1) : 0} pts/rodada</span>
        </div>
        <div class="metric-card" style="border-color:rgba(251,146,60,0.35);">
          <span class="metric-label">Oponente</span>
          <span class="metric-value tabular-nums" style="color:#fb923c;">${scores.opponent} pts</span>
          <span class="metric-subtext">${stratLabel[opponentStrategy]}</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Rodada</span>
          <span class="metric-value tabular-nums">#${round}</span>
          <span class="metric-subtext">Partidas iteradas</span>
        </div>
      </div>

      <div style="background:var(--bg-surface);padding:28px 24px;border-radius:var(--radius-lg);border:1px solid var(--border-card);display:flex;flex-direction:column;gap:20px;">
        <div style="display:flex;justify-content:space-around;align-items:flex-end;gap:16px;">
          <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
            ${this._prisonerSvg('#38bdf8')}
            <span style="font-size:12px;font-weight:800;color:#38bdf8;text-transform:uppercase;">Você</span>
            <span style="font-size:11px;color:var(--text-muted);">${scores.player} pts</span>
          </div>

          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
            ${this._barsSvg()}
            <span style="font-size:11px;color:var(--text-muted);text-align:center;">Sala de<br>Interrogatório</span>
          </div>

          <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
            ${this._prisonerSvg('#fb923c')}
            <span style="font-size:12px;font-weight:800;color:#fb923c;text-transform:uppercase;">Oponente</span>
            ${lastOppMove
              ? `<span style="font-size:11px;font-weight:700;color:${oppColor};">${lastOppMove === 'cooperate' ? 'Cooperou' : 'Traiu'}</span>`
              : `<span style="font-size:11px;color:var(--text-muted);">Aguardando</span>`}
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;border-top:1px solid var(--border-subtle);padding-top:16px;">
          <span style="font-size:13px;font-weight:700;color:var(--text-muted);">Estratégia do Oponente:</span>
          <select id="selectStrategy" style="background:var(--bg-deep);color:var(--text-white);border:1px solid var(--border-card);padding:8px 14px;border-radius:var(--radius-sm);font-size:13px;font-weight:600;">
            <option value="tit-for-tat"       ${opponentStrategy === 'tit-for-tat' ? 'selected' : ''}>Olho por Olho (Tit for Tat)</option>
            <option value="always-defect"      ${opponentStrategy === 'always-defect' ? 'selected' : ''}>Sempre Trair (Egoísta)</option>
            <option value="always-cooperate"   ${opponentStrategy === 'always-cooperate' ? 'selected' : ''}>Sempre Cooperar (Ingênuo)</option>
            <option value="random"             ${opponentStrategy === 'random' ? 'selected' : ''}>Aleatório (50/50)</option>
          </select>
        </div>

        <div class="game-controls">
          <button class="btn btn-primary" id="btnCoop" style="background:#10b981;color:#fff;padding:12px 28px;font-size:15px;">
            Cooperar (+3 se mútuo)
          </button>
          <button class="btn btn-danger" id="btnDefect" style="padding:12px 28px;font-size:15px;">
            Trair (+5 se ele cooperar)
          </button>
          <button class="btn btn-outline" id="btnReset" style="padding:12px 20px;font-size:13px;">Reiniciar</button>
        </div>
      </div>

      <div style="display:flex;gap:8px;overflow-x:auto;padding:4px 0;">
        ${history.slice(0, 10).map(h => `
          <div style="padding:8px 12px;background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);font-size:12px;text-align:center;flex-shrink:0;">
            <div style="color:var(--text-muted);">R#${h.round}</div>
            <div style="font-size:11px;font-weight:800;margin:4px 0;color:${h.player === 'cooperate' ? '#34d399' : '#f43f5e'};">
              ${h.player === 'cooperate' ? 'COOP' : 'TRAIU'} vs <span style="color:${h.opp === 'cooperate' ? '#34d399' : '#f43f5e'};">${h.opp === 'cooperate' ? 'COOP' : 'TRAIU'}</span>
            </div>
            <div class="tabular-nums" style="font-weight:700;color:#94a3b8;">+${h.pPts} / +${h.oPts}</div>
          </div>
        `).join('')}
      </div>
    `;

    root.querySelector('#selectStrategy')?.addEventListener('change', (e) => {
      this.opponentStrategy = e.target.value;
      this.reset();
    });
    root.querySelector('#btnCoop')?.addEventListener('click',   () => this.playMove('cooperate'));
    root.querySelector('#btnDefect')?.addEventListener('click',  () => this.playMove('defect'));
    root.querySelector('#btnReset')?.addEventListener('click',   () => this.reset());
  }

  getTheoremContent() {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <p><strong>Equilíbrio de Nash vs Cooperação Repetida (Axelrod):</strong></p>
        <p>Em uma única rodada isolada, trair é a estratégia dominante e gera o Equilíbrio de Nash ineficiente (1 pt para cada). Porém, na vida real as interações são repetidas.</p>
        <p>No famoso torneio de Robert Axelrod, a estratégia campeã absoluta foi <strong>Olho por Olho (Tit for Tat)</strong>: coopera na primeira jogada e depois replica exatamente o que o outro jogador fez na rodada anterior. Ela pune a traição imediatamente, mas perdoa assim que o oponente volta a cooperar!</p>
      </div>
    `;
  }
}
