/* Jogo: Problema da Secretária (Parada Ótima / Regra dos 37%) */
import { BaseGame } from '../../core/base-game.js';

export class SecretaryProblemGame extends BaseGame {
  constructor() {
    super({
      id: 'secretaria',
      title: 'Problema da Secretária (Parada Ótima)',
      category: 'estrategia',
      subtitle: 'Entreviste candidatos em ordem aleatória. Rejeitou, perdeu. Quando você deve parar e contratar?'
    });

    this.total = 20;
    this.cutoff = Math.round(this.total / Math.E);
    this.candidates = [];
    this.currentIndex = 0;
    this.seenBest = 0;
    this.bestOverall = 0;
    this.gameOver = false;
    this.chosen = null;
  }

  mount(container) {
    super.mount(container);
    this.startRound();
  }

  startRound() {
    const scores = [];
    while (scores.length < this.total) {
      const val = Math.floor(Math.random() * 100) + 1;
      if (!scores.includes(val)) scores.push(val);
    }
    this.candidates = scores;
    this.bestOverall = Math.max(...scores);
    this.currentIndex = 0;
    this.seenBest = 0;
    this.gameOver = false;
    this.chosen = null;
    this.updateUI();
  }

  step(hire) {
    if (this.gameOver) return;
    const score = this.candidates[this.currentIndex];

    if (hire || this.currentIndex === this.total - 1) {
      this.gameOver = true;
      this.chosen = score;
    } else {
      if (score > this.seenBest) {
        this.seenBest = score;
      }
      this.currentIndex++;
    }
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="secRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('secRoot');
    if (!root) return;

    const { candidates, currentIndex, total, gameOver, chosen, bestOverall, cutoff, seenBest } = this;
    const currentScore = candidates[currentIndex];
    const isCalibrating = currentIndex < cutoff;

    const pipsHtml = Array.from({ length: total }, (_, idx) => {
      let cls = 'sec-pip';
      if (idx < cutoff) cls += ' is-calib';
      if (idx < currentIndex) cls += ' is-seen';
      if (idx === currentIndex) cls += ' is-current';
      return `<div class="${cls}" title="Candidato #${idx + 1}"></div>`;
    }).join('');

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Candidato Atual</span>
          <span class="metric-value tabular-nums">#${currentIndex + 1} de ${total}</span>
          <span class="metric-subtext">Fase: ${isCalibrating ? 'Calibragem (1/e)' : 'Seleção Ativa'}</span>
        </div>
        <div class="metric-card" style="border-color: rgba(251, 146, 60, 0.35);">
          <span class="metric-label">Melhor Nota Observada</span>
          <span class="metric-value tabular-nums" style="color: #fb923c;">${seenBest || '-'} pts</span>
          <span class="metric-subtext">Referência mínima para contratar</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Taxa Ótima Teórica</span>
          <span class="metric-value tabular-nums" style="color: #4ade80;">36.8% (1/e)</span>
          <span class="metric-subtext">Parada ideal: após ${cutoff}&ordm; candidato</span>
        </div>
      </div>

      <div style="background: var(--bg-surface); padding: 32px 24px; border-radius: var(--radius-lg); border: 1px solid var(--border-card); display: flex; flex-direction: column; align-items: center; gap: 18px;">
        <div class="sec-timeline">${pipsHtml}</div>

        <span style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.08em;">Dossiê do Candidato #${currentIndex + 1}</span>
        <div class="tabular-nums" style="font-size: 56px; font-weight: 800; color: #ffffff; line-height: 1;">
          ${currentScore} <span style="font-size: 18px; color: var(--text-muted); font-weight: 600;">/ 100 pts</span>
        </div>

        ${gameOver ? `
          <div style="padding: 14px 24px; border-radius: var(--radius-md); font-size: 15px; font-weight: 800; text-align: center; background: ${chosen === bestOverall ? 'rgba(16, 185, 129, 0.15); color: #86efac; border: 1px solid #10b981;' : 'rgba(244, 63, 94, 0.15); color: #fca5a5; border: 1px solid #f43f5e;'};">
            ${chosen === bestOverall ? 'INCRÍVEL! Você contratou o MELHOR candidato de todos!' : `Você contratou nota ${chosen}, mas o melhor da turma era nota ${bestOverall}.`}
          </div>
        ` : `
          <div class="game-controls">
            <button class="btn btn-outline" id="btnReject">Rejeitar e Próximo &rarr;</button>
            <button class="btn btn-primary" id="btnHire">Contratar Agora</button>
          </div>
        `}
      </div>

      <div class="game-controls">
        ${gameOver ? '<button class="btn btn-primary" id="btnNextSec">Entrevistar Nova Turma de 20</button>' : ''}
      </div>
    `;

    root.querySelector('#btnReject')?.addEventListener('click', () => this.step(false));
    root.querySelector('#btnHire')?.addEventListener('click', () => this.step(true));
    root.querySelector('#btnNextSec')?.addEventListener('click', () => this.startRound());
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>A Regra dos 36,8% (1/e) da Parada Ótima:</strong></p>
        <p>O dilema da secretária (ou da busca pelo par perfeito/apartamento) é formalizado pelo problema da parada ideal.</p>
        <p>A matemática prova rigorosamente que a probabilidade de selecionar o melhor candidato absoluto é maximizada rejeitando sem contratar exatamente os primeiros <strong>1/e &approx; 36,8%</strong> (7 em cada 20). Eles servem apenas para calibrar o seu padrão de qualidade. A partir do 8&ordm;, contrate imediatamente o primeiro que superar todos os que você viu antes!</p>
      </div>
    `;
  }
}
