/* Jogo: Problema da Secretária (Parada Ótima / Regra dos 37%) */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent, formatNumber, runMonteCarlo, shuffle } from '../../core/math-utils.js';

export class SecretaryProblemGame extends BaseGame {
  constructor() {
    super({
      id: 'secretaria',
      title: 'Problema da Secretária (Parada Ótima)',
      category: 'estrategia',
      subtitle: 'Você entrevistará 20 candidatos em ordem aleatória. Rejeitou, perdeu. Quando você deve parar e fazer a oferta final?'
    });

    this.totalCandidates = 20;
    this.cutoffIndex = Math.round(this.totalCandidates / Math.E); // ~7 (37%)
    this.stats = { games: 0, pickedBest: 0 };
    this.startRound();
  }

  mount(container) {
    super.mount(container);
    this.startRound();
  }

  startRound() {
    // 20 notas distintas de 1 a 100
    const scores = [];
    while (scores.length < this.totalCandidates) {
      const val = Math.floor(Math.random() * 100) + 1;
      if (!scores.includes(val)) scores.push(val);
    }
    this.candidates = scores;
    this.bestOverall = Math.max(...scores);

    this.currentIndex = 0;
    this.seenBest = 0;
    this.gameOver = false;
    this.chosenScore = null;

    this.updateUI();
  }

  advanceCandidate(hireCurrent) {
    if (this.gameOver) return;

    const currentScore = this.candidates[this.currentIndex];

    if (hireCurrent || this.currentIndex === this.totalCandidates - 1) {
      this.gameOver = true;
      this.chosenScore = currentScore;
      this.stats.games++;
      if (this.chosenScore === this.bestOverall) {
        this.stats.pickedBest++;
      }
    } else {
      if (currentScore > this.seenBest) {
        this.seenBest = currentScore;
      }
      this.currentIndex++;
    }

    this.updateUI();
  }

  async runSimulation37Rule(rounds = 2000) {
    await runMonteCarlo(() => {
      const scores = Array.from({ length: this.totalCandidates }, () => Math.random());
      const best = Math.max(...scores);

      const cutoff = Math.floor(this.totalCandidates / Math.E);
      let benchmark = Math.max(...scores.slice(0, cutoff));

      let picked = scores[this.totalCandidates - 1]; // fallback
      for (let i = cutoff; i < this.totalCandidates; i++) {
        if (scores[i] > benchmark) {
          picked = scores[i];
          break;
        }
      }

      this.stats.games++;
      if (picked === best) {
        this.stats.pickedBest++;
      }
    }, rounds, () => this.updateUI());
  }

  render() {
    this.container.innerHTML = `<div id="secRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('secRoot');
    if (!root) return;

    const { candidates, currentIndex, totalCandidates, gameOver, chosenScore, bestOverall, stats, cutoffIndex } = this;
    const currentScore = candidates[currentIndex];
    const winRate = stats.games ? (stats.pickedBest / stats.games) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Candidato Atual</span>
          <span class="metric-value tabular-nums">#${currentIndex + 1} de ${totalCandidates}</span>
          <span class="metric-subtext">Fase: ${currentIndex < cutoffIndex ? 'Observação (Calibragem)' : 'Seleção Ativa'}</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Taxa de Sucesso Real</span>
          <span class="metric-value tabular-nums" style="color: var(--cat-estrategia);">${formatPercent(winRate)}</span>
          <span class="metric-subtext">Acertos: ${formatNumber(stats.pickedBest)} de ${formatNumber(stats.games)}</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Teoria Ótima (1/e)</span>
          <span class="metric-value tabular-nums" style="color: #10b981;">36.8%</span>
          <span class="metric-subtext">Máximo matemático possível</span>
        </div>
      </div>

      <!-- Candidato na Sala de Entrevista -->
      <div style="background: var(--bg-surface-elevated); padding: 24px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; align-items: center; gap: 14px;">
        <span style="font-size: 13px; color: var(--text-secondary);">Candidato em Avaliação:</span>
        <div style="font-size: 42px; font-weight: 700; color: #ffffff;" class="tabular-nums">
          ${currentScore} <span style="font-size: 18px; color: var(--text-secondary); font-weight: 400;">/ 100 pts</span>
        </div>

        ${gameOver ? `
          <div style="padding: 10px 18px; border-radius: var(--radius-sm); font-size: 14px; font-weight: 600; background: ${chosenScore === bestOverall ? 'rgba(16, 185, 129, 0.15); color: #86efac; border: 1px solid #10b981;' : 'rgba(239, 68, 68, 0.15); color: #fca5a5; border: 1px solid #ef4444;'};">
            ${chosenScore === bestOverall 
              ? '🎉 Você contratou o MELHOR candidato de todos!' 
              : `Você contratou nota ${chosenScore}, mas a melhor nota do grupo era ${bestOverall}.`}
          </div>
        ` : `
          <div style="display: flex; gap: 16px;">
            <button class="btn btn-outline" id="btnReject">Rejeitar e Próximo ⏭️</button>
            <button class="btn btn-primary" id="btnHire">Contratar Agora! ✍️</button>
          </div>
        `}
      </div>

      <div class="simulation-bar">
        ${gameOver ? '<button class="btn btn-primary" id="btnNextSecretary">Nova Entrevista</button>' : '<span>Dica: Rejeite os primeiros 7 (37%) para calibrar a referência!</span>'}
        <div class="sim-actions">
          <button class="btn btn-outline" id="btnSim37k">+2.000 com Regra dos 37%</button>
          <button class="btn btn-danger" id="btnResetSec">Zerar</button>
        </div>
      </div>

      ${this.renderInsights(
        'Dilema comum: Se você contrata os primeiros candidatos, corre o risco de perder talentos incríveis que viriam depois. Se espera demais, o melhor candidato já passou e foi rejeitado irreversivelmente!',
        'A matemática da <strong>Parada Ótima (Optimal Stopping)</strong> prova rigorosamente que a estratégia perfeita é rejeitar sem contratar exatamente os primeiros <strong>1/e ≈ 36.8%</strong> dos candidatos (7 em 20). Use esses primeiros apenas como referência. Depois disso, contrate imediatamente o primeiro candidato que for melhor do que todos os que você viu até então!'
      )}
    `;

    root.querySelector('#btnReject')?.addEventListener('click', () => this.advanceCandidate(false));
    root.querySelector('#btnHire')?.addEventListener('click', () => this.advanceCandidate(true));
    root.querySelector('#btnNextSecretary')?.addEventListener('click', () => this.startRound());
    root.querySelector('#btnSim37k')?.addEventListener('click', () => this.runSimulation37Rule(2000));
    root.querySelector('#btnResetSec')?.addEventListener('click', () => {
      this.stats = { games: 0, pickedBest: 0 };
      this.startRound();
    });
  }
}
