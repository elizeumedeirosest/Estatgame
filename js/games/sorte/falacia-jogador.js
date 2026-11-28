/* Jogo: Falácia do Jogador - Foco na Ilusão da Moeda */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent } from '../../core/math-utils.js';

export class GamblersFallacyGame extends BaseGame {
  constructor() {
    super({
      id: 'falacia-jogador',
      title: 'Falácia do Jogador',
      category: 'sorte',
      subtitle: 'Após 5 caras consecutivas, será que a próxima moeda tem maior probabilidade de dar coroa?'
    });

    this.streakLength = 5;
    this.history = [];
    this.stats = {
      streaksFound: 0,
      nextWasCara: 0,
      nextWasCoroa: 0
    };
    this.currentStreak = 0;
  }

  mount(container) {
    super.mount(container);
    this.flipOnce();
  }

  flipOnce() {
    const isCara = Math.random() < 0.5;
    const result = isCara ? 'K' : 'C';

    if (this.currentStreak >= this.streakLength) {
      this.stats.streaksFound++;
      if (isCara) this.stats.nextWasCara++;
      else this.stats.nextWasCoroa++;
    }

    if (isCara) {
      this.currentStreak++;
    } else {
      this.currentStreak = 0;
    }

    this.history.unshift(result);
    if (this.history.length > 25) this.history.pop();

    this.updateUI();
  }

  flipBurst(count = 10) {
    for (let i = 0; i < count; i++) {
      const isCara = Math.random() < 0.5;
      const result = isCara ? 'K' : 'C';

      if (this.currentStreak >= this.streakLength) {
        this.stats.streaksFound++;
        if (isCara) this.stats.nextWasCara++;
        else this.stats.nextWasCoroa++;
      }

      if (isCara) {
        this.currentStreak++;
      } else {
        this.currentStreak = 0;
      }

      this.history.unshift(result);
      if (this.history.length > 25) this.history.pop();
    }
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="gamblerRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('gamblerRoot');
    if (!root) return;

    const { stats, history, currentStreak, streakLength } = this;
    const lastResult = history[0] || 'K';
    const coroaRate = stats.streaksFound ? (stats.nextWasCoroa / stats.streaksFound) : 0;
    const caraRate = stats.streaksFound ? (stats.nextWasCara / stats.streaksFound) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Sequência Atual de Caras</span>
          <span class="metric-value tabular-nums" style="color: ${currentStreak >= streakLength ? '#f59e0b' : 'var(--text-white)'};">
            ${currentStreak}x seguidas
          </span>
          <span class="metric-subtext">${currentStreak >= streakLength ? '🔥 Alerta de Sequência Ativa!' : 'Lançando moedas...'}</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Próximo = Coroa (Compensou?)</span>
          <span class="metric-value tabular-nums" style="color: var(--accent-gold);">${stats.streaksFound ? formatPercent(coroaRate) : '50.0%'}</span>
          <span class="metric-subtext">${stats.nextWasCoroa} vezes após ${streakLength}x caras</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Próximo = Cara (Repetiu)</span>
          <span class="metric-value tabular-nums">${stats.streaksFound ? formatPercent(caraRate) : '50.0%'}</span>
          <span class="metric-subtext">${stats.nextWasCara} vezes após ${streakLength}x caras</span>
        </div>
      </div>

      <!-- Moeda Visual Monumental -->
      <div class="coin-stage">
        <div class="coin-hero-visual" style="border-color: ${lastResult === 'K' ? 'var(--accent-cyan)' : 'var(--accent-gold)'}; color: ${lastResult === 'K' ? 'var(--accent-cyan)' : 'var(--accent-gold)'};">
          ${lastResult}
        </div>
        <span style="font-size: 14px; font-weight: 700; color: var(--text-white);">
          Último resultado: ${lastResult === 'K' ? 'CARA (K)' : 'COROA (C)'}
        </span>

        <!-- Trilha dos Lançamentos Recentes -->
        <div class="coin-history-bar">
          ${history.map(c => `
            <div class="coin-chip ${c === 'K' ? 'cara' : 'coroa'}">${c}</div>
          `).join('')}
        </div>
      </div>

      <div class="game-controls">
        <button class="btn btn-primary" id="btnFlipCoin">Lançar 1 Moeda</button>
        <button class="btn btn-outline" id="btnFlip10">Lançar +10 Moedas Rápidas</button>
      </div>
    `;

    root.querySelector('#btnFlipCoin')?.addEventListener('click', () => this.flipOnce());
    root.querySelector('#btnFlip10')?.addEventListener('click', () => this.flipBurst(10));
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>Axioma da Independência Estocástica:</strong></p>
        <p>A Falácia do Jogador (ou Falácia de Monte Carlo) decorre da ilusão de que processos aleatórios possuem memória ou uma força de "justiça universal" que busca corrigir desvios no curto prazo.</p>
        <p>Matematicamente, se dois eventos A e B são independentes:</p>
        <p style="font-family: var(--font-mono); color: var(--accent-gold);">P(Coroa | 5 Caras Anteriores) = P(Coroa) = 0,50 (50%)</p>
        <p>A moeda é um objeto físico inanimado sem memória. A Lei dos Grandes Números opera por <em>diluição</em> no infinito de novos eventos, e <strong>nunca por compensação</strong> mágica dos eventos passados.</p>
      </div>
    `;
  }
}
