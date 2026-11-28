/* Jogo: Paradoxo dos Aniversários — Visual de Calendário com Avatars */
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

  /* Converte dia do ano → "15 Jan", "03 Jul" etc */
  _dayLabel(dayOfYear) {
    const months = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    const days = [31,28,31,30,31,30,31,31,30,31,30,31];
    let d = dayOfYear;
    let m = 0;
    while (d > days[m]) { d -= days[m]; m++; }
    return `${String(d).padStart(2,'0')} ${months[m]}`;
  }

  /* Cor determinística por pessoa baseada em id */
  _personColor(id) {
    const hue = (id * 47) % 360;
    return `hsl(${hue}, 70%, 65%)`;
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
    const matchDay = this.currentTrial?.matchDay;
    const matchingMembers = matchDay
      ? this.currentTrial.members.filter(m => m.day === matchDay)
      : [];

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Pessoas na Sala</span>
          <span class="metric-value tabular-nums">${this.groupSize}</span>
          <span class="metric-subtext">${totalPairs} pares comparados</span>
        </div>
        <div class="metric-card" style="border-color: rgba(251,113,133,0.4);">
          <span class="metric-label">Probabilidade Teórica</span>
          <span class="metric-value tabular-nums" style="color: #fb7185;">${formatPercent(theo)}</span>
          <span class="metric-subtext">de ao menos 1 par coincidir</span>
        </div>
        <div class="metric-card" style="border-color: ${hasMatch ? 'rgba(52,211,153,0.4)' : 'var(--border-card)'};">
          <span class="metric-label">Resultado</span>
          <span class="metric-value" style="font-size: 15px; color: ${hasMatch ? '#34d399' : '#94a3b8'};">
            ${hasMatch ? '✓ Coincidência!' : '✗ Sem par'}
          </span>
          <span class="metric-subtext">${hasMatch ? `Dia ${this._dayLabel(matchDay)}` : 'Nenhum par igual'}</span>
        </div>
      </div>

      <!-- Slider -->
      <div class="bday-controls-row">
        <span class="bday-slider-label">Ajustar sala:</span>
        <input type="range" id="bdaySlider" min="2" max="60" value="${this.groupSize}" class="bday-slider" />
        <span class="bday-slider-val tabular-nums">${this.groupSize} pessoas</span>
      </div>

      <!-- Resultado com destaque se houver match -->
      ${hasMatch ? `
        <div class="bday-match-banner">
          <div class="bday-match-avatars">
            ${matchingMembers.map(m => `
              <div class="bday-avatar" style="background: ${this._personColor(m.id)};">
                P${m.id}
              </div>
            `).join(`<div class="bday-match-eq">=</div>`)}
          </div>
          <div class="bday-match-text">
            Aniversário em comum: <strong>${this._dayLabel(matchDay)}</strong>
          </div>
        </div>
      ` : ''}

      <!-- Grid de pessoas na sala -->
      <div class="bday-room-grid">
        ${(this.currentTrial?.members || []).map(m => {
          const isMatch = m.day === matchDay;
          return `
            <div class="bday-person-chip ${isMatch ? 'is-match' : ''}" title="Pessoa ${m.id}">
              <div class="bday-person-dot" style="background: ${this._personColor(m.id)};"></div>
              <span class="bday-person-date">${this._dayLabel(m.day)}</span>
            </div>
          `;
        }).join('')}
      </div>

      <div class="game-controls">
        <button class="btn btn-primary" id="btnResample">Sortear Nova Sala com ${this.groupSize} Pessoas</button>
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
