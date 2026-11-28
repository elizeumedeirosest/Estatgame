/* Jogo: Paradoxo dos Aniversários */
import { BaseGame } from '../../core/base-game.js';
import { randomInt, formatPercent, formatNumber, runMonteCarlo } from '../../core/math-utils.js';

export class BirthdayParadoxGame extends BaseGame {
  constructor() {
    super({
      id: 'aniversarios',
      title: 'Paradoxo dos Aniversários',
      category: 'ilusoes',
      subtitle: 'Quantas pessoas em uma sala são necessárias para que duas façam aniversário no mesmo dia?'
    });

    this.groupSize = 23;
    this.history = [];
    this.stats = { totalSims: 0, matchedSims: 0 };
  }

  mount(container) {
    super.mount(container);
    this.runSingleTrial();
  }

  calculateTheoreticalProbability(n) {
    if (n > 365) return 1;
    let probNoMatch = 1;
    for (let i = 0; i < n; i++) {
      probNoMatch *= (365 - i) / 365;
    }
    return 1 - probNoMatch;
  }

  runSingleTrial() {
    const days = new Set();
    let collision = null;
    const people = [];

    for (let i = 1; i <= this.groupSize; i++) {
      const day = randomInt(1, 365);
      if (days.has(day) && !collision) {
        collision = day;
      }
      days.add(day);
      people.push({ id: i, day });
    }

    this.stats.totalSims++;
    if (collision) this.stats.matchedSims++;

    this.currentTrial = { people, collision };
    this.updateUI();
  }

  async runBatchSimulation(rounds = 1000) {
    await runMonteCarlo(() => {
      const days = new Set();
      let hasMatch = false;
      for (let i = 0; i < this.groupSize; i++) {
        const d = Math.floor(Math.random() * 365);
        if (days.has(d)) {
          hasMatch = true;
          break;
        }
        days.add(d);
      }
      this.stats.totalSims++;
      if (hasMatch) this.stats.matchedSims++;
    }, rounds, () => this.updateUI());
  }

  render() {
    this.container.innerHTML = `<div id="bdayRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('bdayRoot');
    if (!root) return;

    const theoProb = this.calculateTheoreticalProbability(this.groupSize);
    const expProb = this.stats.totalSims > 0 ? (this.stats.matchedSims / this.stats.totalSims) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Tamanho do Grupo (Pessoas)</span>
          <span class="metric-value tabular-nums">${this.groupSize}</span>
          <span class="metric-subtext">Ponto crítico: 23 pessoas = 50.7%</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Probabilidade Teórica</span>
          <span class="metric-value tabular-nums" style="color: var(--cat-ilusoes)">${formatPercent(theoProb)}</span>
          <span class="metric-subtext">Cálculo de pares combinados</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Taxa Observada (${formatNumber(this.stats.totalSims)} salas)</span>
          <span class="metric-value tabular-nums">${formatPercent(expProb)}</span>
          <span class="metric-subtext">${formatNumber(this.stats.matchedSims)} salas com coincidência</span>
        </div>
      </div>

      <!-- Barra de Controle do Tamanho do Grupo -->
      <div style="background: var(--bg-surface-elevated); padding: 18px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 10px;">
        <div style="display: flex; justify-content: space-between; font-size: 13px;">
          <span>Ajustar tamanho da sala: <strong>${this.groupSize} pessoas</strong></span>
          <span>Pares de comparação possíveis: <strong>${(this.groupSize * (this.groupSize - 1)) / 2}</strong></span>
        </div>
        <input type="range" id="groupSizeSlider" min="2" max="75" value="${this.groupSize}" style="width: 100%; accent-color: var(--cat-ilusoes); cursor: pointer;" />
      </div>

      <!-- Resultado da Sala Atual -->
      <div style="background: var(--bg-surface-elevated); padding: 20px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-weight: 600; font-size: 14px;">Amostra da Sala Atual:</span>
          <span class="brand-badge" style="color: ${this.currentTrial?.collision ? 'var(--color-success)' : 'var(--text-secondary)'}">
            ${this.currentTrial?.collision ? '✓ Coincidência Encontrada!' : 'Nenhuma colisão'}
          </span>
        </div>
        
        <div style="display: flex; flex-wrap: wrap; gap: 6px; max-height: 140px; overflow-y: auto;">
          ${(this.currentTrial?.people || []).map(p => {
            const isMatch = p.day === this.currentTrial?.collision;
            const style = isMatch 
              ? 'background: rgba(16, 185, 129, 0.2); border-color: #10b981; color: #86efac; font-weight: 600;' 
              : 'background: var(--bg-subtle); border-color: var(--border-subtle); color: var(--text-secondary);';
            return `
              <div style="padding: 4px 8px; border-radius: var(--radius-sm); border: 1px solid; font-size: 11px; ${style}">
                P${p.id}: Dia ${p.day}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Ações e Simulação -->
      <div class="simulation-bar">
        <button class="btn btn-primary" id="btnNewTrial">Sortear Nova Sala</button>
        <div class="sim-actions">
          <button class="btn btn-outline" id="btnSim1k">+1.000 Salas</button>
          <button class="btn btn-outline" id="btnSim10k">+10.000 Salas</button>
          <button class="btn btn-danger" id="btnResetBday">Zerar</button>
        </div>
      </div>

      ${this.renderInsights(
        'Pensamos: "Para alguém fazer aniversário no mesmo dia que eu, preciso de muitas pessoas (cerca de 183 para 50%)". Achamos que 23 pessoas daria uma chance mínima (menos de 10%).',
        'Não procuramos alguém com aniversário no <em>seu</em> dia, mas <strong>qualquer par de pessoas</strong> que coincida. Em um grupo de 23 pessoas, há 253 pares distintos comparados entre si. A chance de todos os 253 pares serem diferentes cai para menos de 50%!'
      )}
    `;

    // Listeners
    const slider = root.querySelector('#groupSizeSlider');
    slider.addEventListener('input', (e) => {
      this.groupSize = parseInt(e.target.value, 10);
      this.stats = { totalSims: 0, matchedSims: 0 };
      this.runSingleTrial();
    });

    root.querySelector('#btnNewTrial').addEventListener('click', () => this.runSingleTrial());
    root.querySelector('#btnSim1k').addEventListener('click', () => this.runBatchSimulation(1000));
    root.querySelector('#btnSim10k').addEventListener('click', () => this.runBatchSimulation(10000));
    root.querySelector('#btnResetBday').addEventListener('click', () => {
      this.stats = { totalSims: 0, matchedSims: 0 };
      this.runSingleTrial();
    });
  }
}
