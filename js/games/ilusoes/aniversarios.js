/* Jogo: Paradoxo dos Aniversários - Foco em Experimentação Interativa */
import { BaseGame } from '../../core/base-game.js';
import { randomInt, formatPercent } from '../../core/math-utils.js';

export class BirthdayParadoxGame extends BaseGame {
  constructor() {
    super({
      id: 'aniversarios',
      title: 'Paradoxo dos Aniversários',
      category: 'ilusoes',
      subtitle: 'Quantas pessoas em uma sala são necessárias para que duas façam aniversário no mesmo dia?'
    });

    this.groupSize = 23;
    this.currentTrial = null;
  }

  mount(container) {
    super.mount(container);
    this.sampleRoom();
  }

  calculateTheoretical(n) {
    if (n > 365) return 1;
    let probNoMatch = 1;
    for (let i = 0; i < n; i++) {
      probNoMatch *= (365 - i) / 365;
    }
    return 1 - probNoMatch;
  }

  sampleRoom() {
    const days = new Set();
    let matchDay = null;
    const members = [];

    for (let i = 1; i <= this.groupSize; i++) {
      const d = randomInt(1, 365);
      if (days.has(d) && !matchDay) {
        matchDay = d;
      }
      days.add(d);
      members.push({ id: i, day: d });
    }

    this.currentTrial = { members, matchDay };
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="bdayRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('bdayRoot');
    if (!root) return;

    const theo = this.calculateTheoretical(this.groupSize);
    const hasMatch = Boolean(this.currentTrial?.matchDay);
    const totalPairs = (this.groupSize * (this.groupSize - 1)) / 2;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Tamanho da Sala</span>
          <span class="metric-value tabular-nums">${this.groupSize} pessoas</span>
          <span class="metric-subtext">${totalPairs} pares distintos comparados</span>
        </div>
        <div class="metric-card" style="border-color: rgba(245, 158, 11, 0.3);">
          <span class="metric-label">Probabilidade Teórica</span>
          <span class="metric-value tabular-nums" style="color: var(--accent-gold);">${formatPercent(theo)}</span>
          <span class="metric-subtext">Chance de ao menos 1 par coincidir</span>
        </div>
      </div>

      <!-- Slider Dinâmico do Tamanho da Sala -->
      <div style="background: var(--bg-surface); padding: 22px; border-radius: var(--radius-md); border: 1px solid var(--border-card); display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 600;">
          <span>Ajuste a quantidade de pessoas na sala:</span>
          <span class="tabular-nums" style="color: var(--accent-cyan); font-size: 16px;">${this.groupSize} pessoas</span>
        </div>
        <input type="range" id="bdaySlider" min="2" max="60" value="${this.groupSize}" style="width: 100%; accent-color: var(--accent-gold); cursor: pointer;" />
      </div>

      <!-- Pessoas na Sala Atual -->
      <div style="background: var(--bg-surface); padding: 24px; border-radius: var(--radius-md); border: 1px solid var(--border-card); display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-weight: 700; font-size: 15px;">Amostra da Sala Atual:</span>
          <span style="font-weight: 700; font-size: 13px; color: ${hasMatch ? '#10b981' : 'var(--text-muted)'}; background: ${hasMatch ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.05)'}; padding: 4px 12px; border-radius: var(--radius-full);">
            ${hasMatch ? `✓ Par com Aniversário no Dia ${this.currentTrial.matchDay}!` : 'Nenhum aniversário coincidiu'}
          </span>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 8px; max-height: 160px; overflow-y: auto;">
          ${(this.currentTrial?.members || []).map(m => {
            const isMatch = m.day === this.currentTrial?.matchDay;
            return `
              <div style="padding: 6px 10px; border-radius: var(--radius-sm); font-size: 12px; font-weight: 600; border: 1px solid ${isMatch ? '#10b981' : 'var(--border-card)'}; background: ${isMatch ? 'rgba(16, 185, 129, 0.2)' : 'var(--bg-card)'}; color: ${isMatch ? '#86efac' : 'var(--text-body)'};">
                P${m.id}: Dia ${m.day}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="game-controls">
        <button class="btn btn-primary" id="btnResample">Sortear Outro Grupo com ${this.groupSize} Pessoas</button>
      </div>
    `;

    root.querySelector('#bdaySlider')?.addEventListener('input', (e) => {
      this.groupSize = parseInt(e.target.value, 10);
      this.sampleRoom();
    });

    root.querySelector('#btnResample')?.addEventListener('click', () => this.sampleRoom());
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>Análise Combinatória & Princípio das Gavetas:</strong></p>
        <p>A intuição humana erra porque pensa: <em>"Quantas pessoas preciso reunir para que alguém faça aniversário no <strong>meu</strong> dia?"</em> (resposta: cerca de 183 para 50%).</p>
        <p>Porém, o paradoxo compara <strong>qualquer par de pessoas</strong> na sala. Com 23 pessoas, o número de combinações de pares é:</p>
        <p style="font-family: var(--font-mono); color: var(--accent-gold);">C(23, 2) = (23 × 22) / 2 = 253 pares!</p>
        <p>A chance de todos os 253 pares terem aniversários diferentes cai para <strong>49,3%</strong>. Logo, a chance de pelo menos uma coincidência é <strong>50,7%</strong>!</p>
      </div>
    `;
  }
}
