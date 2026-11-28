/* Jogo: Problema de Monty Hall */
import { BaseGame } from '../../core/base-game.js';
import { randomInt, formatPercent, formatNumber, runMonteCarlo } from '../../core/math-utils.js';

export class MontyHallGame extends BaseGame {
  constructor() {
    super({
      id: 'monty-hall',
      title: 'Problema de Monty Hall',
      category: 'ilusoes',
      subtitle: 'Você deve trocar de porta após o apresentador revelar uma cabra?'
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

    // Monty abre uma porta com cabra diferente da escolhida pelo jogador
    const goatDoors = [1, 2, 3].filter(d => d !== doorNumber && d !== this.state.carDoor);
    this.state.revealedDoor = goatDoors[Math.floor(Math.random() * goatDoors.length)];

    this.updateUI();
  }

  finishRound(switchChoice) {
    if (this.state.gameOver || this.state.selectedDoor === null) return;

    const finalDoor = switchChoice 
      ? [1, 2, 3].find(d => d !== this.state.selectedDoor && d !== this.state.revealedDoor)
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

  async runBatchSimulation(rounds = 1000) {
    await runMonteCarlo(() => {
      const car = randomInt(1, 3);
      const initial = randomInt(1, 3);
      
      // Estratégia Manter: ganha se acertou de primeira (1/3)
      this.state.stats.stayTotal++;
      if (initial === car) this.state.stats.stayWins++;

      // Estratégia Trocar: ganha se errou de primeira (2/3)
      this.state.stats.switchTotal++;
      if (initial !== car) this.state.stats.switchWins++;
    }, rounds, () => this.updateUI());
  }

  render() {
    this.container.innerHTML = `
      <div id="montyHallRoot"></div>
    `;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('montyHallRoot');
    if (!root) return;

    const { selectedDoor, revealedDoor, carDoor, gameOver, result, stats } = this.state;
    const stayRate = stats.stayTotal ? formatPercent(stats.stayWins / stats.stayTotal) : '0.0%';
    const switchRate = stats.switchTotal ? formatPercent(stats.switchWins / stats.switchTotal) : '0.0%';

    root.innerHTML = `
      <!-- Métricas em Tempo Real -->
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Taxa ao Manter (${formatNumber(stats.stayTotal)})</span>
          <span class="metric-value tabular-nums">${stayRate}</span>
          <span class="metric-subtext">Teoria: 33.3% (1/3)</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Taxa ao Trocar (${formatNumber(stats.switchTotal)})</span>
          <span class="metric-value tabular-nums" style="color: var(--color-success)">${switchRate}</span>
          <span class="metric-subtext">Teoria: 66.7% (2/3)</span>
        </div>
      </div>

      <!-- Área Interativa das Portas -->
      <div class="doors-container">
        ${[1, 2, 3].map(door => {
          let doorStatus = '';
          let prizeIcon = '🚪';

          if (selectedDoor === door) doorStatus = 'selected';
          if (revealedDoor === door) {
            doorStatus = 'opened';
            prizeIcon = '🐐';
          }
          if (gameOver) {
            doorStatus = 'opened';
            prizeIcon = door === carDoor ? '🚗' : '🐐';
          }

          return `
            <div class="door-wrapper">
              <div class="door-element ${doorStatus}" data-door="${door}">
                <span class="door-prize">${prizeIcon}</span>
                <span class="door-number">Porta ${door}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Controles de Ação -->
      <div style="display: flex; justify-content: center; gap: 12px; margin-bottom: 20px;">
        ${selectedDoor && !gameOver ? `
          <button class="btn btn-outline" id="btnStay">Manter Porta ${selectedDoor}</button>
          <button class="btn btn-primary" id="btnSwitch">Trocar de Porta</button>
        ` : gameOver ? `
          <button class="btn btn-primary" id="btnNextRound">Próxima Rodada</button>
        ` : `
          <p style="color: var(--text-secondary); font-size: 14px;">Clique em uma das portas para iniciar a escolha.</p>
        `}
      </div>

      <!-- Simulação Rápida Monte Carlo -->
      <div class="simulation-bar">
        <span class="sim-info">Simulador Automático de Monte Carlo:</span>
        <div class="sim-actions">
          <button class="btn btn-outline" id="btnSim100">+100 Rodadas</button>
          <button class="btn btn-outline" id="btnSim1k">+1.000 Rodadas</button>
          <button class="btn btn-outline" id="btnSim10k">+10.000 Rodadas</button>
          <button class="btn btn-danger" id="btnResetStats">Zerar Dados</button>
        </div>
      </div>

      <!-- Intuição vs Realidade -->
      ${this.renderInsights(
        'Depois que o apresentador elimina uma cabra e restam duas portas, a intuição comum sugere que a chance seria de 50% para cada uma, tornando a troca irrelevante.',
        'Sua porta inicial tinha apenas 1/3 de chance de conter o carro. As outras duas portas somavam 2/3. Ao revelar intencionalmente uma cabra entre as outras duas, Monty concentra todos os 2/3 de probabilidade na porta restante!'
      )}
    `;

    // Event Listeners das Portas
    root.querySelectorAll('.door-element').forEach(el => {
      el.addEventListener('click', () => {
        const doorNum = parseInt(el.getAttribute('data-door'), 10);
        this.selectDoor(doorNum);
      });
    });

    // Ações de Manter / Trocar
    const btnStay = root.querySelector('#btnStay');
    if (btnStay) btnStay.addEventListener('click', () => this.finishRound(false));

    const btnSwitch = root.querySelector('#btnSwitch');
    if (btnSwitch) btnSwitch.addEventListener('click', () => this.finishRound(true));

    const btnNext = root.querySelector('#btnNextRound');
    if (btnNext) btnNext.addEventListener('click', () => this.startNewRound());

    // Botões de Simulação
    root.querySelector('#btnSim100')?.addEventListener('click', () => this.runBatchSimulation(100));
    root.querySelector('#btnSim1k')?.addEventListener('click', () => this.runBatchSimulation(1000));
    root.querySelector('#btnSim10k')?.addEventListener('click', () => this.runBatchSimulation(10000));
    root.querySelector('#btnResetStats')?.addEventListener('click', () => {
      this.state.stats = { stayWins: 0, stayTotal: 0, switchWins: 0, switchTotal: 0 };
      this.updateUI();
    });
  }
}
