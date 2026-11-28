/* Jogo: Problema de Monty Hall - Portas com CSS 3D e Animação Real */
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

    this.state = {
      carDoor: null,
      selectedDoor: null,
      revealedDoor: null,
      finalDoor: null,
      phase: 'choose',  /* 'choose' | 'decide' | 'result' */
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
    this.state.carDoor    = randomInt(1, 3);
    this.state.selectedDoor = null;
    this.state.revealedDoor = null;
    this.state.finalDoor  = null;
    this.state.phase      = 'choose';
    this.state.result     = null;
    this.updateUI();
  }

  /* Fase 1: jogador escolhe uma porta */
  selectDoor(doorNumber) {
    if (this.state.phase !== 'choose') return;

    this.state.selectedDoor = doorNumber;

    /* Apresentador revela UMA porta com cabra (não a escolhida, não o carro) */
    const goatDoors = [1, 2, 3].filter(d =>
      d !== doorNumber && d !== this.state.carDoor
    );
    this.state.revealedDoor = goatDoors[Math.floor(Math.random() * goatDoors.length)];

    this.state.phase = 'decide';
    this.updateUI();
  }

  /* Fase 2: jogador decide trocar ou manter */
  decide(switchChoice) {
    if (this.state.phase !== 'decide') return;

    const finalDoor = switchChoice
      ? [1, 2, 3].find(d => d !== this.state.selectedDoor && d !== this.state.revealedDoor)
      : this.state.selectedDoor;

    const won = finalDoor === this.state.carDoor;
    this.state.finalDoor = finalDoor;
    this.state.phase  = 'result';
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

    const { selectedDoor, revealedDoor, carDoor, phase, result, stats, finalDoor } = this.state;
    const stayRate   = stats.stayTotal   ? formatPercent(stats.stayWins   / stats.stayTotal)   : '—';
    const switchRate = stats.switchTotal ? formatPercent(stats.switchWins / stats.switchTotal) : '—';

    /* Monta o HTML das três portas */
    const doorsHtml = [1, 2, 3].map(door => {
      let extraClass = '';
      let icon        = '';
      let statusLabel = `Porta 0${door}`;
      let hasBubble   = false;
      let clickable   = false;

      if (phase === 'choose') {
        /* Todas fechadas, todas clicáveis */
        icon = this._doorSvg();
        clickable = true;
      }

      if (phase === 'decide') {
        if (door === revealedDoor) {
          /* Porta revelada pelo apresentador: aberta com cabra */
          extraClass = 'mh-opened';
          icon       = this._goatSvg();
          hasBubble  = true;
          statusLabel = 'Cabra!';
        } else if (door === selectedDoor) {
          /* Porta escolhida: destacada, fechada */
          extraClass  = 'mh-selected';
          icon        = this._doorSvg();
          statusLabel = 'Sua escolha';
        } else {
          /* Porta restante: fechada, não clicável */
          icon = this._doorSvg();
        }
      }

      if (phase === 'result') {
        extraClass = 'mh-opened';
        if (door === finalDoor && door === carDoor) {
          icon = this._carSvg();
          extraClass += ' mh-win';
          statusLabel = 'Você ganhou!';
        } else if (door === carDoor) {
          icon = this._carSvg();
          statusLabel = 'O carro!';
        } else {
          icon = this._goatSvg();
          hasBubble = true;
          statusLabel = 'Cabra';
        }
      }

      return `
        <div class="mh-door ${extraClass}" data-door="${door}" ${clickable ? 'role="button" tabindex="0"' : ''}>
          <span class="mh-door-num">0${door}</span>
          <div class="mh-door-icon">
            ${hasBubble ? '<div class="mh-bubble">BÉÉÉÉ!</div>' : ''}
            ${icon}
          </div>
          <span class="mh-door-label">${statusLabel}</span>
        </div>
      `;
    }).join('');

    /* Controles por fase */
    let controlsHtml = '';

    if (phase === 'choose') {
      controlsHtml = `<p class="mh-hint">Clique em uma porta para começar.</p>`;
    }

    if (phase === 'decide') {
      controlsHtml = `
        <p class="mh-hint">O apresentador abriu uma porta com cabra. O que você faz?</p>
        <div class="mh-decide-btns">
          <button class="mh-btn mh-btn-stay"   id="mhBtnStay">Manter Porta 0${selectedDoor}</button>
          <button class="mh-btn mh-btn-switch"  id="mhBtnSwitch">Trocar de Porta →</button>
        </div>
      `;
    }

    if (phase === 'result') {
      const won = result?.won;
      controlsHtml = `
        <div class="mh-result ${won ? 'mh-result-win' : 'mh-result-lose'}">
          <span class="mh-result-emoji">${won ? '🎉' : '🐐'}</span>
          <span class="mh-result-text">${won ? 'Parabéns! Você ganhou o carro!' : 'Ops! Era a cabra.'}</span>
        </div>
        <button class="mh-btn mh-btn-next" id="mhBtnNext">Jogar novamente</button>
      `;
    }

    root.innerHTML = `
      <!-- Métricas -->
      <div class="mh-metrics">
        <div class="mh-metric">
          <span class="mh-metric-label">Mantendo</span>
          <span class="mh-metric-value">${stayRate}</span>
          <span class="mh-metric-sub">${stats.stayWins}/${stats.stayTotal}</span>
        </div>
        <div class="mh-metric mh-metric-accent">
          <span class="mh-metric-label">Trocando</span>
          <span class="mh-metric-value">${switchRate}</span>
          <span class="mh-metric-sub">${stats.switchWins}/${stats.switchTotal}</span>
        </div>
      </div>

      <!-- Palco das Portas -->
      <div class="mh-stage">${doorsHtml}</div>

      <!-- Controles -->
      <div class="mh-controls">${controlsHtml}</div>
    `;

    /* Eventos */
    if (phase === 'choose') {
      root.querySelectorAll('.mh-door[role="button"]').forEach(el => {
        el.addEventListener('click', () => this.selectDoor(parseInt(el.dataset.door, 10)));
        el.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') this.selectDoor(parseInt(el.dataset.door, 10));
        });
      });
    }

    root.querySelector('#mhBtnStay')?.addEventListener('click', () => this.decide(false));
    root.querySelector('#mhBtnSwitch')?.addEventListener('click', () => this.decide(true));
    root.querySelector('#mhBtnNext')?.addEventListener('click', () => this.startNewRound());
  }

  /* SVGs internos para evitar emoji */
  _doorSvg() {
    return `<svg viewBox="0 0 48 72" width="52" height="78" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="44" height="68" rx="4" fill="#1a1f35" stroke="rgba(99,102,241,0.4)" stroke-width="2"/>
      <rect x="8" y="10" width="14" height="20" rx="2" fill="rgba(99,102,241,0.08)" stroke="rgba(99,102,241,0.2)" stroke-width="1"/>
      <rect x="26" y="10" width="14" height="20" rx="2" fill="rgba(99,102,241,0.08)" stroke="rgba(99,102,241,0.2)" stroke-width="1"/>
      <rect x="8" y="38" width="32" height="24" rx="2" fill="rgba(99,102,241,0.08)" stroke="rgba(99,102,241,0.2)" stroke-width="1"/>
      <circle cx="30" cy="38" r="2.5" fill="rgba(99,102,241,0.6)"/>
    </svg>`;
  }

  _goatSvg() {
    return `<svg viewBox="0 0 64 64" width="58" height="58" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Corpo -->
      <ellipse cx="32" cy="40" rx="18" ry="14" fill="#374151"/>
      <!-- Cabeça -->
      <ellipse cx="44" cy="26" rx="12" ry="10" fill="#4b5563"/>
      <!-- Olho -->
      <circle cx="49" cy="24" r="2" fill="#f9fafb"/>
      <circle cx="49.8" cy="24" r="1" fill="#111827"/>
      <!-- Orelha -->
      <ellipse cx="40" cy="17" rx="4" ry="2.5" fill="#6b7280" transform="rotate(-20 40 17)"/>
      <!-- Chifrinhos -->
      <path d="M42 18 Q40 12 38 10" stroke="#9ca3af" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M46 17 Q46 11 48 9" stroke="#9ca3af" stroke-width="1.5" stroke-linecap="round"/>
      <!-- Pernas -->
      <rect x="20" y="52" width="6" height="10" rx="3" fill="#374151"/>
      <rect x="30" y="54" width="6" height="8" rx="3" fill="#374151"/>
      <rect x="40" y="52" width="6" height="10" rx="3" fill="#374151"/>
      <!-- Rabinho -->
      <ellipse cx="14" cy="36" rx="5" ry="3" fill="#6b7280" transform="rotate(30 14 36)"/>
    </svg>`;
  }

  _carSvg() {
    return `<svg viewBox="0 0 72 48" width="68" height="46" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Carroceria -->
      <rect x="4" y="22" width="64" height="20" rx="6" fill="#1e3a5f"/>
      <!-- Teto -->
      <path d="M18 22 Q22 10 32 10 L44 10 Q52 10 56 22 Z" fill="#1e40af"/>
      <!-- Janelas -->
      <path d="M22 22 Q24 14 30 14 L38 14 Q44 14 46 22 Z" fill="#93c5fd" opacity="0.5"/>
      <!-- Rodas -->
      <circle cx="18" cy="40" r="8" fill="#111827"/>
      <circle cx="18" cy="40" r="5" fill="#374151"/>
      <circle cx="54" cy="40" r="8" fill="#111827"/>
      <circle cx="54" cy="40" r="5" fill="#374151"/>
      <!-- Faróis -->
      <ellipse cx="66" cy="28" rx="4" ry="3" fill="#fbbf24" opacity="0.9"/>
      <ellipse cx="6"  cy="28" rx="4" ry="3" fill="#fbbf24" opacity="0.3"/>
      <!-- Detalhe lateral -->
      <path d="M4 32 L68 32" stroke="rgba(99,102,241,0.3)" stroke-width="1"/>
    </svg>`;
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>Probabilidade Condicional & Regra de Bayes:</strong></p>
        <p>Ao escolher uma porta entre 3, sua chance inicial de acertar é <strong>1/3 (33%)</strong>. As duas portas restantes somadas têm <strong>2/3 (67%)</strong>.</p>
        <p>O apresentador <em>nunca</em> abre o carro — ele obrigatoriamente descarta uma cabra entre as portas não escolhidas. Com isso, toda a probabilidade de 2/3 das portas não escolhidas se <em>concentra</em> na única porta restante.</p>
        <p>Resultado: <strong>trocar sempre vence em 2/3 dos casos</strong>. Manter só vence em 1/3.</p>
      </div>
    `;
  }
}
