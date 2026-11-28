/* Jogo: Problema de Monty Hall - Foco em Gameplay & Decisão */
import { BaseGame } from '../../core/base-game.js';
import { randomInt, formatPercent, formatNumber } from '../../core/math-utils.js';

export class MontyHallGame extends BaseGame {
  constructor() {
    super({
      id: 'monty-hall',
      title: 'Problema de Monty Hall',
      category: 'ilusoes',
      subtitle: 'O apresentador revelou uma cabra em uma das portas restantes. Você troca ou mantém?'
    });

    this.state = {
      carDoor: null,
      selectedDoor: null,
      revealedDoor: null,
      gameOver: false,
      result: null,
      stats: {
        stayWins: 0,
        stayTotal: 0,
        switchWins: 0,
        switchTotal: 0
      }
    };
  }

  mount(container) {
    super.mount(container);
    this.startNewRound();
  }

  startNewRound() {
    this.state.carDoor = randomInt(1, 3);
    this.state.selectedDoor = null;
    this.state.revealedDoor = null;
    this.state.gameOver = false;
    this.state.result = null;
    this.updateUI();
  }

  selectDoor(doorNumber) {
    if (this.state.selectedDoor !== null || this.state.gameOver) return;

    this.state.selectedDoor = doorNumber;
    const goatDoors = [1, 2, 3].filter(d => d !== doorNumber && d !== this.state.carDoor);
    this.state.revealedDoor = goatDoors[Math.floor(Math.random() * goatDoors.length)];
    this.updateUI();
  }

  finishRound(switchChoice) {
    if (this.state.gameOver || this.state.selectedDoor === null) return;

    const finalDoor = switchChoice 
      ? [1, 3, 2].find(d => d !== this.state.selectedDoor && d !== this.state.revealedDoor)
      : this.state.selectedDoor;

    const won = finalDoor === this.state.carDoor;
    this.state.gameOver = true;
    this.state.result = { won, finalDoor, switchChoice };

    if (switchChoice) {
      this.state.stats.switchTotal++;
      if (won) this.state.stats.switchWins++;
    } else {
      this.state.stats.stayTotal++;
      if (won) this.state.stats.stayWins++;
    }

    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="montyHallRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('montyHallRoot');
    if (!root) return;

    const { selectedDoor, revealedDoor, carDoor, gameOver, stats } = this.state;
    const stayRate = stats.stayTotal ? formatPercent(stats.stayWins / stats.stayTotal) : '0%';
    const switchRate = stats.switchTotal ? formatPercent(stats.switchWins / stats.switchTotal) : '0%';

    root.innerHTML = `
      <!-- Métricas Claras do Jogador -->
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Taxa ao Manter Porta</span>
          <span class="metric-value tabular-nums">${stayRate}</span>
          <span class="metric-subtext">${stats.stayWins} vitórias em ${stats.stayTotal} tentativas</span>
        </div>
        <div class="metric-card" style="border-color: rgba(245, 158, 11, 0.3);">
          <span class="metric-label">Taxa ao Trocar Porta</span>
          <span class="metric-value tabular-nums" style="color: var(--accent-gold);">${switchRate}</span>
          <span class="metric-subtext">${stats.switchWins} vitórias em ${stats.switchTotal} tentativas</span>
        </div>
      </div>

      <!-- As 3 Portas de TV -->
      <div class="doors-arena">
        ${[1, 2, 3].map(door => {
          let cardClass = '';
          let icon = '🚪';
          let statusText = 'Escolher';

          if (selectedDoor === door) {
            cardClass = 'selected';
            statusText = 'Sua Escolha';
          }
          if (revealedDoor === door) {
            cardClass = 'opened locked';
            icon = '🐐';
            statusText = 'Cabra Revelada!';
          }
          if (gameOver) {
            cardClass = 'opened locked';
            icon = door === carDoor ? '🏎️' : '🐐';
            statusText = door === carDoor ? 'Carro Vencedor!' : 'Cabra';
          }

          return `
            <div class="door-card ${cardClass}" data-door="${door}">
              <span class="door-tag">Porta 0${door}</span>
              <span class="door-visual">${icon}</span>
              <span class="door-status-pill">${statusText}</span>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Controles de Ação do Jogador -->
      <div class="game-controls">
        ${selectedDoor && !gameOver ? `
          <button class="btn btn-outline" id="btnStay">Manter Porta 0${selectedDoor}</button>
          <button class="btn btn-gold" id="btnSwitch">Trocar para a Outra Porta &rarr;</button>
        ` : gameOver ? `
          <button class="btn btn-primary" id="btnNextRound">Jogar Próxima Rodada</button>
        ` : `
          <p style="color: var(--text-muted); font-size: 14px;">Clique em uma das portas acima para fazer sua escolha inicial.</p>
        `}
      </div>
    `;

    root.querySelectorAll('.door-card:not(.locked)').forEach(el => {
      el.addEventListener('click', () => {
        const d = parseInt(el.getAttribute('data-door'), 10);
        this.selectDoor(d);
      });
    });

    root.querySelector('#btnStay')?.addEventListener('click', () => this.finishRound(false));
    root.querySelector('#btnSwitch')?.addEventListener('click', () => this.finishRound(true));
    root.querySelector('#btnNextRound')?.addEventListener('click', () => this.startNewRound());
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>Teorema da Probabilidade Condicional & Regra de Bayes:</strong></p>
        <p>No início, ao escolher uma porta entre 3, a probabilidade de acertar o carro é de exatamente <strong>1/3 (33,3%)</strong>, enquanto as outras duas portas acumulam <strong>2/3 (66,7%)</strong> de chance.</p>
        <p>O apresentador não abre uma porta qualquer: ele <em>obrigatoriamente</em> sabe onde está o carro e abre uma porta com cabra entre as duas que sobraram. Ao fazer isso, toda a probabilidade original de 2/3 é canalizada diretamente para a porta restante!</p>
        <p>Portanto, trocar de porta <strong>dobra suas chances de vitória</strong> de 1/3 para 2/3.</p>
      </div>
    `;
  }
}
