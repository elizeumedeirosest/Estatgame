/* Jogo: Problema de Monty Hall - Palco Game Show 3D e Celebração Central */
import { BaseGame } from '../../core/base-game.js';
import { randomInt, formatPercent } from '../../core/math-utils.js';

export class MontyHallGame extends BaseGame {
  constructor() {
    super({
      id: 'monty-hall',
      title: 'Problema de Monty Hall',
      category: 'ilusoes',
      subtitle: 'Trocar ou manter? A intuição engana.'
    });

    this.revealTimer = null;
    this.state = {
      carDoor: null,
      selectedDoor: null,
      revealedDoor: null,
      finalDoor: null,
      phase: 'choose', /* 'choose' | 'revealing' | 'decide' | 'result' */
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

  destroy() {
    if (this.revealTimer) {
      clearTimeout(this.revealTimer);
      this.revealTimer = null;
    }
    super.destroy();
  }

  startNewRound() {
    if (this.revealTimer) {
      clearTimeout(this.revealTimer);
      this.revealTimer = null;
    }
    this.state.carDoor = randomInt(1, 3);
    this.state.selectedDoor = null;
    this.state.revealedDoor = null;
    this.state.finalDoor = null;
    this.state.phase = 'choose';
    this.state.result = null;
    this.updateUI();
  }

  /* Fase 1: jogador escolhe uma porta; apresentador abre uma cabra apos pausa dramatica */
  selectDoor(doorNumber) {
    if (this.state.phase !== 'choose') return;

    this.state.selectedDoor = doorNumber;
    this.state.phase = 'revealing';
    this.updateUI();

    const goatDoors = [1, 2, 3].filter(d => d !== doorNumber && d !== this.state.carDoor);
    const chosenGoatDoor = goatDoors[Math.floor(Math.random() * goatDoors.length)];

    this.revealTimer = setTimeout(() => {
      this.revealTimer = null;
      this.state.revealedDoor = chosenGoatDoor;
      this.state.phase = 'decide';
      this.updateUI();
    }, 450);
  }

  /* Fase 2: jogador decide manter ou trocar */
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

    const doorsHtml = [1, 2, 3].map(door => {
      let extraClass = '';
      let insideIcon = '';
      let statusLabel = `Porta 0${door}`;
      let hasBubble = false;
      let clickable = false;

      if (phase === 'choose') {
        clickable = true;
      } else if (phase === 'revealing') {
        if (door === selectedDoor) {
          extraClass = 'mh-selected';
          statusLabel = 'Sua Escolha';
        }
      } else if (phase === 'decide') {
        if (door === revealedDoor) {
          extraClass = 'mh-opened';
          insideIcon = this._goatSvg();
          hasBubble = true;
          statusLabel = 'Cabra';
        } else if (door === selectedDoor) {
          extraClass = 'mh-selected';
          statusLabel = 'Sua Escolha';
        } else {
          extraClass = 'mh-mystery';
          statusLabel = 'Fechada';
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
          insideIcon = this._goatSvg();
          hasBubble = true;
          statusLabel = door === finalDoor ? 'Sua Escolha' : 'Cabra';
        }
      }

      return `
        <div class="mh-door-slot ${extraClass}" data-door="${door}" ${clickable ? 'role="button" tabindex="0"' : ''}>
          <span class="mh-door-num">0${door}</span>
          <div class="mh-door-frame">
            <div class="mh-door-interior">
              ${hasBubble ? '<div class="mh-bubble">BÉÉÉÉ!</div>' : ''}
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

    let controlsHtml = '';
    if (phase === 'choose') {
      controlsHtml = `<p class="mh-hint">Etapa 1 de 2 — Escolha uma das três portas fechadas.</p>`;
    } else if (phase === 'revealing') {
      controlsHtml = `<p class="mh-hint mh-hint-active">Você escolheu a Porta 0${selectedDoor}. O apresentador está abrindo uma cabra...</p>`;
    } else if (phase === 'decide') {
      controlsHtml = `
        <p class="mh-hint mh-hint-active">Etapa 2 de 2 — O apresentador revelou uma cabra na Porta 0${revealedDoor}. Você mantém ou troca?</p>
        <div class="mh-decide-btns">
          <button class="mh-btn mh-btn-stay" id="mhBtnStay">Manter Porta 0${selectedDoor}</button>
          <button class="mh-btn mh-btn-switch" id="mhBtnSwitch">Trocar de Porta &rarr;</button>
        </div>
      `;
    }

    /* Banner grande e centralizado de resultado (sem emoji generico) */
    const won = result?.won;
    const celebrationHtml = phase === 'result' ? `
      <div class="mh-celebration-overlay">
        <div class="mh-celebration-card ${won ? 'is-win' : 'is-lose'}">
          <div class="mh-celebration-badge">
            ${won ? this._trophySvg() : this._goatSvg()}
          </div>
          <h2 class="mh-celebration-heading">${won ? 'PARABÉNS!' : 'OPS! CABRA!'}</h2>
          <p class="mh-celebration-sub">
            ${won
              ? 'Você conquistou o carro esportivo!'
              : `O carro estava na Porta 0${carDoor}.`}
          </p>
          <button class="mh-btn mh-btn-next" id="mhBtnNext">Jogar Novamente</button>
        </div>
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

      <div class="mh-stage-wrapper">
        <div class="mh-stage">${doorsHtml}</div>
        ${celebrationHtml}
      </div>

      <div class="mh-controls">${controlsHtml}</div>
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

  _trophySvg() {
    return `<svg viewBox="0 0 64 64" width="60" height="60" fill="none" xmlns="http://www.w3.org/2000/svg">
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

  _goatSvg() {
    return `<svg viewBox="0 0 64 64" width="62" height="62" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="30" cy="40" rx="17" ry="13" fill="#475569"/>
      <ellipse cx="44" cy="25" rx="11" ry="9" fill="#64748b"/>
      <circle cx="48" cy="23" r="2.2" fill="#f8fafc"/>
      <circle cx="48.7" cy="23" r="1" fill="#0f172a"/>
      <ellipse cx="39" cy="17" rx="4" ry="2.2" fill="#94a3b8" transform="rotate(-22 39 17)"/>
      <path d="M41 17 Q39 11 36 9" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/>
      <path d="M46 16 Q47 10 50 8" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/>
      <rect x="19" y="50" width="5" height="10" rx="2.5" fill="#475569"/>
      <rect x="28" y="52" width="5" height="8" rx="2.5" fill="#475569"/>
      <rect x="38" y="50" width="5" height="10" rx="2.5" fill="#475569"/>
      <ellipse cx="13" cy="35" rx="4.5" ry="2.5" fill="#94a3b8" transform="rotate(28 13 35)"/>
    </svg>`;
  }

  _carSvg() {
    return `<svg viewBox="0 0 80 48" width="76" height="46" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="22" width="68" height="18" rx="6" fill="#dc2626"/>
      <path d="M18 22 Q24 9 35 9 L49 9 Q58 9 62 22 Z" fill="#ef4444"/>
      <path d="M23 21 Q26 13 34 13 L46 13 Q52 13 54 21 Z" fill="#bae6fd" opacity="0.75"/>
      <circle cx="21" cy="40" r="7.5" fill="#0f172a"/>
      <circle cx="21" cy="40" r="3.5" fill="#94a3b8"/>
      <circle cx="59" cy="40" r="7.5" fill="#0f172a"/>
      <circle cx="59" cy="40" r="3.5" fill="#94a3b8"/>
      <ellipse cx="72" cy="28" rx="3.5" ry="2.5" fill="#fde047"/>
      <path d="M8 31 L72 31" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>
    </svg>`;
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>Probabilidade Condicional &amp; Regra de Bayes:</strong></p>
        <p>Ao escolher uma porta entre 3, sua chance inicial de acertar é <strong>1/3 (33,3%)</strong>. As outras duas portas somadas concentram <strong>2/3 (66,7%)</strong>.</p>
        <p>O apresentador <em>nunca</em> abre o carro — ele obrigatoriamente revela uma cabra entre as portas não escolhidas. Com isso, toda a probabilidade de 2/3 se transfere para a única porta restante fechada.</p>
        <p>Resultado: <strong>trocar vence em 2/3 dos casos (66,7%)</strong>, enquanto manter vence em apenas 1/3 (33,3%).</p>
      </div>
    `;
  }
}
