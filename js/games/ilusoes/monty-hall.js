/* Jogo: Problema de Monty Hall - Portas Maiores, Foco Central com Blur e Cabra Pixel Art */
import { BaseGame } from '../../core/base-game.js';
import { randomInt, formatPercent } from '../../core/math-utils.js';

export class MontyHallGame extends BaseGame {
  constructor() {
    super({
      id: 'monty-hall',
      title: 'Problema de Monty Hall',
      category: 'ilusoes',
      subtitle: 'Escolha uma porta. O apresentador descarta uma cabra. Você abre sua porta ou troca?'
    });

    this.state = {
      carDoor: null,
      selectedDoor: null,
      revealedDoor: null,
      finalDoor: null,
      phase: 'choose', /* 'choose' | 'decide' | 'result' */
      result: null,
      stats: {
        stayWins: 0, stayTotal: 0,
        switchWins: 0, switchTotal: 0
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
    this.state.finalDoor = null;
    this.state.phase = 'choose';
    this.state.result = null;
    this.updateUI();
  }

  /* Fase 1: clicar na porta expande ela no centro com blur no fundo */
  selectDoor(doorNumber) {
    if (this.state.phase !== 'choose') return;

    this.state.selectedDoor = doorNumber;
    const goatDoors = [1, 2, 3].filter(d => d !== doorNumber && d !== this.state.carDoor);
    this.state.revealedDoor = goatDoors[Math.floor(Math.random() * goatDoors.length)];
    this.state.phase = 'decide';
    this.updateUI();
  }

  /* Fase 2: abrir a porta escolhida ou trocar para a outra porta fechada */
  decide(switchChoice) {
    if (this.state.phase !== 'decide') return;

    const finalDoor = switchChoice
      ? [1, 2, 3].find(d => d !== this.state.selectedDoor && d !== this.state.revealedDoor)
      : this.state.selectedDoor;

    const won = finalDoor === this.state.carDoor;
    this.state.finalDoor = finalDoor;
    this.state.phase = 'result';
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
    this.container.innerHTML = `<div id="montyHallRoot" class="mh-root"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('montyHallRoot');
    if (!root) return;

    const { selectedDoor, revealedDoor, carDoor, phase, result, stats, finalDoor } = this.state;
    const stayRate = stats.stayTotal ? formatPercent(stats.stayWins / stats.stayTotal) : '—';
    const switchRate = stats.switchTotal ? formatPercent(stats.switchWins / stats.switchTotal) : '—';
    const otherClosedDoor = selectedDoor && revealedDoor
      ? [1, 2, 3].find(d => d !== selectedDoor && d !== revealedDoor)
      : null;

    const doorsHtml = [1, 2, 3].map(door => {
      let extraClass = '';
      let insideIcon = '';
      let statusLabel = `Porta 0${door}`;
      let clickable = false;

      if (phase === 'choose') {
        clickable = true;
      } else if (phase === 'decide') {
        if (door === revealedDoor) {
          extraClass = 'mh-opened mh-revealed';
          insideIcon = ''; /* goat hidden in blurred bg - only shown in modal reveal */
          statusLabel = 'Revelada';
        } else if (door === selectedDoor) {
          extraClass = 'mh-selected';
          statusLabel = 'Sua Escolha';
        }
      } else if (phase === 'result') {
        extraClass = 'mh-opened';
        if (door === carDoor) {
          insideIcon = this._carSvg();
          if (door === finalDoor) {
            extraClass += ' mh-win';
            statusLabel = 'Seu Prêmio';
          } else {
            statusLabel = 'O Carro';
          }
        } else {
          insideIcon = this._pixelGoatSvg();
          statusLabel = door === finalDoor ? 'Sua Escolha' : 'Cabra';
        }
      }

      return `
        <div class="mh-door-slot ${extraClass}" data-door="${door}" ${clickable ? 'role="button" tabindex="0"' : ''}>
          <span class="mh-door-num">0${door}</span>
          <div class="mh-door-frame">
            <div class="mh-door-interior">
              ${insideIcon}
            </div>
            <div class="mh-door-leaf">
              <div class="mh-door-panel-top"></div>
              <div class="mh-door-panel-bottom"></div>
              <div class="mh-door-knob"></div>
            </div>
          </div>
          <span class="mh-door-label">${statusLabel}</span>
        </div>
      `;
    }).join('');

    /* Overlay de foco central com blur ao clicar em uma porta */
    const focusOverlayHtml = phase === 'decide' ? `
      <div class="mh-focus-backdrop">
        <div class="mh-focus-modal">
          <div class="mh-focus-row">
            <!-- Porta escolhida: fechada (decisão) -->
            <div class="mh-focus-door-wrap">
              <span class="mh-door-num" style="font-size: 14px;">PORTA 0${selectedDoor}</span>
              <div class="mh-door-frame mh-door-frame-lg">
                <div class="mh-door-leaf">
                  <div class="mh-door-panel-top"></div>
                  <div class="mh-door-panel-bottom"></div>
                  <div class="mh-door-knob"></div>
                </div>
              </div>
              <span class="mh-focus-tag mh-tag-selected">SUA ESCOLHA</span>
            </div>

            <!-- Divisor -->
            <div class="mh-focus-vs">ou</div>

            <!-- Porta revelada pelo apresentador: cabra visível -->
            <div class="mh-focus-door-wrap">
              <span class="mh-door-num" style="font-size: 14px;">PORTA 0${revealedDoor}</span>
              <div class="mh-door-frame mh-door-frame-lg mh-door-frame-revealed">
                <div class="mh-door-interior">${this._pixelGoatSvg()}</div>
                <div class="mh-door-leaf mh-leaf-open">
                  <div class="mh-door-panel-top"></div>
                  <div class="mh-door-panel-bottom"></div>
                  <div class="mh-door-knob"></div>
                </div>
              </div>
              <span class="mh-focus-tag mh-tag-goat">CABRA</span>
            </div>
          </div>

          <p class="mh-focus-info">
            O apresentador revelou uma <strong>cabra</strong> na Porta 0${revealedDoor}.<br>
            Você mantém a <strong>Porta 0${selectedDoor}</strong> ou troca pela <strong>Porta 0${otherClosedDoor}</strong>?
          </p>

          <div class="mh-decide-btns">
            <button class="mh-btn mh-btn-stay" id="mhBtnStay">Manter Porta 0${selectedDoor}</button>
            <button class="mh-btn mh-btn-switch" id="mhBtnSwitch">Trocar para Porta 0${otherClosedDoor} &rarr;</button>
          </div>
        </div>
      </div>
    ` : '';

    /* Banner grande e centralizado de resultado (sem emoji generico) */
    const won = result?.won;
    const resultBannerHtml = phase === 'result' ? `
      <div class="mh-celebration-banner ${won ? 'is-win' : 'is-lose'}">
        <div class="mh-celebration-badge">
          ${won ? this._trophySvg() : this._pixelGoatSvg()}
        </div>
        <h2 class="mh-celebration-heading">${won ? 'PARABÉNS!' : 'OPS! ERA A CABRA!'}</h2>
        <p class="mh-celebration-sub">
          ${won
            ? 'Você ganhou o carro esportivo!'
            : `O carro estava na Porta 0${carDoor}.`}
        </p>
        <button class="mh-btn mh-btn-next" id="mhBtnNext">Jogar Novamente</button>
      </div>
    ` : '';

    root.innerHTML = `
      <div class="mh-metrics">
        <div class="mh-metric">
          <span class="mh-metric-label">Mantendo</span>
          <span class="mh-metric-value tabular-nums">${stayRate}</span>
          <span class="mh-metric-sub">${stats.stayWins} / ${stats.stayTotal}</span>
        </div>
        <div class="mh-metric mh-metric-accent">
          <span class="mh-metric-label">Trocando</span>
          <span class="mh-metric-value tabular-nums">${switchRate}</span>
          <span class="mh-metric-sub">${stats.switchWins} / ${stats.switchTotal}</span>
        </div>
      </div>

      ${resultBannerHtml}

      <div class="mh-stage-wrapper">
        <div class="mh-stage ${phase === 'decide' ? 'is-blurred' : ''}">${doorsHtml}</div>
        ${focusOverlayHtml}
      </div>

      <div class="mh-controls">
        ${phase === 'choose' ? `<p class="mh-hint">Clique em uma porta.</p>` : ''}
      </div>
    `;

    if (phase === 'choose') {
      root.querySelectorAll('.mh-door-slot[role="button"]').forEach(el => {
        el.addEventListener('click', () => this.selectDoor(parseInt(el.dataset.door, 10)));
        el.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.selectDoor(parseInt(el.dataset.door, 10));
          }
        });
      });
    }

    root.querySelector('#mhBtnStay')?.addEventListener('click', () => this.decide(false));
    root.querySelector('#mhBtnSwitch')?.addEventListener('click', () => this.decide(true));
    root.querySelector('#mhBtnNext')?.addEventListener('click', () => this.startNewRound());
  }

  /* Cabra desenhada em Pixel Art SVG (sem balao e sem emoji) */
  _pixelGoatSvg() {
    return `<svg viewBox="0 0 16 16" width="112" height="112" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
      <!-- Chifres -->
      <rect x="9" y="1" width="1" height="2" fill="#d97706"/>
      <rect x="10" y="2" width="1" height="1" fill="#f59e0b"/>
      <rect x="12" y="1" width="1" height="2" fill="#d97706"/>
      <rect x="11" y="2" width="1" height="1" fill="#f59e0b"/>
      <!-- Orelha -->
      <rect x="8" y="3" width="1" height="2" fill="#94a3b8"/>
      <!-- Cabeca e Focinho -->
      <rect x="9" y="3" width="4" height="4" fill="#e2e8f0"/>
      <rect x="13" y="4" width="2" height="3" fill="#cbd5e1"/>
      <!-- Olho -->
      <rect x="11" y="4" width="1" height="1" fill="#0f172a"/>
      <!-- Nariz e Barbicha -->
      <rect x="14" y="5" width="1" height="1" fill="#f43f5e"/>
      <rect x="12" y="7" width="1" height="2" fill="#94a3b8"/>
      <!-- Pescoço e Corpo -->
      <rect x="8" y="6" width="3" height="3" fill="#cbd5e1"/>
      <rect x="3" y="7" width="7" height="5" fill="#e2e8f0"/>
      <rect x="4" y="8" width="5" height="3" fill="#f8fafc"/>
      <!-- Rabinho -->
      <rect x="2" y="6" width="1" height="2" fill="#cbd5e1"/>
      <!-- Pernas e Cascos -->
      <rect x="3" y="12" width="2" height="2" fill="#94a3b8"/>
      <rect x="3" y="14" width="2" height="1" fill="#334155"/>
      <rect x="8" y="12" width="2" height="2" fill="#94a3b8"/>
      <rect x="8" y="14" width="2" height="1" fill="#334155"/>
    </svg>`;
  }

  _trophySvg() {
    return `<svg viewBox="0 0 64 64" width="64" height="64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 12H46V26C46 33.732 39.732 40 32 40C24.268 40 18 33.732 18 26V12Z" fill="url(#trophyGrad)" stroke="#fde68a" stroke-width="2"/>
      <path d="M18 16H10C10 24 13 28 18 28" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M46 16H54C54 24 51 28 46 28" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="29" y="40" width="6" height="10" fill="#d97706"/>
      <rect x="20" y="50" width="24" height="6" rx="2" fill="#f59e0b"/>
      <defs>
        <linearGradient id="trophyGrad" x1="18" y1="12" x2="46" y2="40" gradientUnits="userSpaceOnUse">
          <stop stop-color="#fde68a"/>
          <stop offset="1" stop-color="#d97706"/>
        </linearGradient>
      </defs>
    </svg>`;
  }

  _carSvg() {
    return `<svg viewBox="0 0 20 12" width="136" height="82" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
      <!-- Teto e Vidro -->
      <rect x="5" y="1" width="9" height="1" fill="#ef4444"/>
      <rect x="4" y="2" width="11" height="3" fill="#dc2626"/>
      <rect x="6" y="2" width="3" height="2" fill="#bae6fd"/>
      <rect x="10" y="2" width="4" height="2" fill="#bae6fd"/>
      <!-- Carroceria -->
      <rect x="1" y="5" width="18" height="4" fill="#ef4444"/>
      <rect x="2" y="4" width="16" height="1" fill="#dc2626"/>
      <rect x="1" y="6" width="18" height="1" fill="#f87171"/>
      <!-- Farol e Lanterna -->
      <rect x="18" y="6" width="1" height="2" fill="#fde047"/>
      <rect x="1" y="6" width="1" height="2" fill="#fca5a5"/>
      <!-- Rodas -->
      <rect x="3" y="8" width="4" height="3" fill="#0f172a"/>
      <rect x="4" y="9" width="2" height="1" fill="#cbd5e1"/>
      <rect x="13" y="8" width="4" height="3" fill="#0f172a"/>
      <rect x="14" y="9" width="2" height="1" fill="#cbd5e1"/>
    </svg>`;
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>Probabilidade Condicional &amp; Regra de Bayes:</strong></p>
        <p>Ao escolher uma porta entre 3, sua chance inicial de acertar é <strong>1/3 (33,3%)</strong>. As outras duas portas somadas concentram <strong>2/3 (66,7%)</strong>.</p>
        <p>O apresentador <em>nunca</em> abre o carro, pois ele obrigatoriamente revela uma cabra entre as portas não escolhidas. Com isso, toda a probabilidade de 2/3 se transfere para a única porta restante fechada.</p>
        <p>Resultado: <strong>trocar vence em 2/3 dos casos (66,7%)</strong>, enquanto manter vence em apenas 1/3 (33,3%).</p>
      </div>
    `;
  }
}
