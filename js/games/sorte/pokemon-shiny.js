/* Jogo: Pokémon Shiny - Pikachu pixel art e probabilidade de encontrar shiny */
import { BaseGame } from '../../core/base-game.js';
import { formatNumber } from '../../core/math-utils.js';

export class PokemonShinyGame extends BaseGame {
  constructor() {
    super({
      id: 'pokemon-shiny',
      title: 'Pokémon Shiny',
      category: 'sorte',
      subtitle: 'A chance de encontrar um Pikachu shiny na Geração 6+ é de 1 em 4096. Quanto tempo você vai levar?'
    });

    this.encounters   = 0;
    this.foundShiny   = false;
    this.autoRunning  = false;
    this.autoInterval = null;
    this.PROB         = 1 / 4096;
  }

  mount(container) {
    super.mount(container);
    this.reset();
  }

  destroy() {
    this._stopAuto();
    super.destroy();
  }

  reset() {
    this._stopAuto();
    this.encounters  = 0;
    this.foundShiny  = false;
    this.autoRunning = false;
    this.updateUI();
  }

  _stopAuto() {
    if (this.autoInterval) {
      clearInterval(this.autoInterval);
      this.autoInterval = null;
    }
    this.autoRunning = false;
  }

  encounter(count = 1) {
    if (this.foundShiny) return;
    for (let i = 0; i < count; i++) {
      this.encounters++;
      if (Math.random() < this.PROB) {
        this.foundShiny = true;
        this._stopAuto();
        break;
      }
    }
    this.updateUI();
  }

  toggleAuto() {
    if (this.foundShiny) return;
    if (this.autoRunning) {
      this._stopAuto();
      this.updateUI();
    } else {
      this.autoRunning = true;
      this.autoInterval = setInterval(() => {
        if (!this.container || this.foundShiny) {
          this._stopAuto();
          this.updateUI();
          return;
        }
        this.encounter(10);
      }, 80);
    }
  }

  /* Pikachu pixel art SVG */
  _pikachuSvg(shiny = false) {
    const yellow = shiny ? '#ff6b35' : '#ffd700';
    const dark   = shiny ? '#c94b1e' : '#c8a800';
    const cheek  = shiny ? '#ff4444' : '#ff6b6b';
    const ear    = shiny ? '#8b2d10' : '#1a0a00';
    const size   = 96;
    return `<svg viewBox="0 0 20 24" width="${size}" height="${Math.round(size*24/20)}"
      shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"
      style="${shiny ? 'filter:drop-shadow(0 0 12px rgba(255,100,0,0.8));' : ''}">
      <!-- Orelhas -->
      <rect x="2"  y="0" width="3" height="4" fill="${ear}"/>
      <rect x="15" y="0" width="3" height="4" fill="${ear}"/>
      <rect x="3"  y="1" width="1" height="2" fill="${yellow}"/>
      <rect x="16" y="1" width="1" height="2" fill="${yellow}"/>
      <!-- Cabeca -->
      <rect x="4"  y="3" width="12" height="9" fill="${yellow}"/>
      <rect x="3"  y="4" width="14" height="7" fill="${yellow}"/>
      <!-- Olhos -->
      <rect x="6"  y="5" width="2" height="2" fill="#0f172a"/>
      <rect x="12" y="5" width="2" height="2" fill="#0f172a"/>
      <rect x="6"  y="5" width="1" height="1" fill="#ffffff" opacity="0.6"/>
      <rect x="12" y="5" width="1" height="1" fill="#ffffff" opacity="0.6"/>
      <!-- Nariz -->
      <rect x="9"  y="7" width="2" height="1" fill="${dark}"/>
      <!-- Boca -->
      <rect x="8"  y="8" width="4" height="1" fill="${dark}"/>
      <rect x="7"  y="9" width="2" height="1" fill="${dark}"/>
      <rect x="11" y="9" width="2" height="1" fill="${dark}"/>
      <!-- Bochechas -->
      <rect x="4"  y="8" width="2" height="2" fill="${cheek}" opacity="0.8"/>
      <rect x="14" y="8" width="2" height="2" fill="${cheek}" opacity="0.8"/>
      <!-- Corpo -->
      <rect x="5"  y="12" width="10" height="8" fill="${yellow}"/>
      <rect x="4"  y="13" width="12" height="6" fill="${yellow}"/>
      <!-- Barriga -->
      <rect x="6"  y="14" width="8" height="5" fill="${dark}" opacity="0.3"/>
      <!-- Rabo -->
      <rect x="17" y="11" width="2" height="2" fill="${yellow}"/>
      <rect x="18" y="10" width="2" height="3" fill="${yellow}"/>
      <rect x="18" y="9"  width="1" height="2" fill="${yellow}"/>
      <!-- Pernas -->
      <rect x="6"  y="20" width="3" height="4" fill="${dark}"/>
      <rect x="11" y="20" width="3" height="4" fill="${dark}"/>
      <!-- Pes -->
      <rect x="5"  y="23" width="4" height="1" fill="#0f172a"/>
      <rect x="10" y="23" width="4" height="1" fill="#0f172a"/>
      <!-- Bracos -->
      <rect x="2"  y="13" width="3" height="4" fill="${yellow}"/>
      <rect x="15" y="13" width="3" height="4" fill="${yellow}"/>
      ${shiny ? `<!-- Brilho shiny -->
        <rect x="1" y="1" width="2" height="2" fill="#fff" opacity="0.9"/>
        <rect x="17" y="1" width="2" height="2" fill="#fff" opacity="0.9"/>
      ` : ''}
    </svg>`;
  }

  render() {
    this.container.innerHTML = `<div id="shinyRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('shinyRoot');
    if (!root) return;

    const pCumulative = 1 - Math.pow(1 - this.PROB, this.encounters);
    const expected    = Math.round(1 / this.PROB);

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card" style="border-color:rgba(234,179,8,0.4);">
          <span class="metric-label">Probabilidade por Encontro</span>
          <span class="metric-value tabular-nums" style="color:#fbbf24;">1 / 4.096</span>
          <span class="metric-subtext">Geração 6+ (a partir do XY)</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Encontros Realizados</span>
          <span class="metric-value tabular-nums">${formatNumber(this.encounters)}</span>
          <span class="metric-subtext">Esperado: ~${formatNumber(expected)} encontros</span>
        </div>
        <div class="metric-card" style="border-color:rgba(${this.foundShiny ? '255,107,53' : '139,92,246'},0.4);">
          <span class="metric-label">Probabilidade Acumulada</span>
          <span class="metric-value tabular-nums" style="color:${this.foundShiny ? '#ff6b35' : '#8b5cf6'};">
            ${(pCumulative * 100).toFixed(this.encounters > 0 ? 2 : 1)}%
          </span>
          <span class="metric-subtext">P(encontrar em até ${formatNumber(this.encounters)} tentativas)</span>
        </div>
      </div>

      <!-- Arena Pokémon -->
      <div style="background:linear-gradient(135deg,#0f172a 0%,#1a0533 100%);padding:32px 24px;border-radius:var(--radius-lg);border:1px solid rgba(139,92,246,0.3);display:flex;flex-direction:column;align-items:center;gap:24px;">
        <!-- Pikachu display -->
        <div style="position:relative;display:inline-flex;align-items:center;justify-content:center;gap:32px;">
          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
            <div style="font-size:11px;font-weight:800;color:#94a3b8;text-transform:uppercase;letter-spacing:0.1em;">Normal</div>
            ${this._pikachuSvg(false)}
          </div>
          <div style="font-size:24px;font-weight:900;color:rgba(255,255,255,0.3);">VS</div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;${!this.foundShiny ? 'filter:blur(8px);opacity:0.4;' : ''}">
            <div style="font-size:11px;font-weight:800;color:${this.foundShiny ? '#ff6b35' : '#94a3b8'};text-transform:uppercase;letter-spacing:0.1em;">✨ Shiny</div>
            ${this._pikachuSvg(true)}
          </div>
        </div>

        <!-- Resultado ou status -->
        ${this.foundShiny ? `
          <div style="text-align:center;padding:16px 24px;border-radius:12px;background:rgba(255,107,53,0.12);border:2px solid #ff6b35;animation:pulse 1.5s ease-in-out infinite;">
            <div style="font-size:22px;font-weight:900;color:#ff6b35;">✨ SHINY ENCONTRADO!</div>
            <div style="font-size:14px;color:#fdba74;margin-top:4px;">Após ${formatNumber(this.encounters)} encontros (esperado: ~4.096)</div>
          </div>
        ` : `
          <div style="font-size:14px;color:var(--text-muted);text-align:center;">
            ${this.autoRunning ? '🔄 Procurando automaticamente...' : 'Pressione para iniciar a busca pelo Pikachu Shiny'}
          </div>
        `}

        <!-- Barra de progresso probabilística -->
        <div style="width:100%;max-width:400px;display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);">
            <span>Probabilidade acumulada</span>
            <span>${(pCumulative * 100).toFixed(2)}%</span>
          </div>
          <div style="height:8px;background:rgba(255,255,255,0.08);border-radius:4px;overflow:hidden;">
            <div style="height:100%;width:${Math.min(100, pCumulative * 100)}%;background:linear-gradient(90deg,#8b5cf6,#ff6b35);border-radius:4px;transition:width 0.3s ease;"></div>
          </div>
          <div style="font-size:11px;color:var(--text-muted);text-align:center;">
            Com 4.096 tentativas: 63.2% de chance. Com 8.192: 86.5%. Com 16.384: 98.1%.
          </div>
        </div>
      </div>

      <!-- Controles -->
      <div class="game-controls" style="flex-wrap:wrap;">
        ${!this.foundShiny ? `
          <button class="btn btn-primary" id="btnEncounter1">Encontrar (+1)</button>
          <button class="btn btn-outline"  id="btnEncounter100">Encontrar (+100)</button>
          <button class="btn ${this.autoRunning ? 'btn-danger' : 'btn-outline'}" id="btnAuto">
            ${this.autoRunning ? '⏹ Parar Auto' : '▶ Busca Automática'}
          </button>
        ` : ''}
        <button class="btn btn-danger" id="btnResetShiny">Reiniciar</button>
      </div>
    `;

    root.querySelector('#btnEncounter1')?.addEventListener('click',   () => this.encounter(1));
    root.querySelector('#btnEncounter100')?.addEventListener('click', () => this.encounter(100));
    root.querySelector('#btnAuto')?.addEventListener('click',         () => this.toggleAuto());
    root.querySelector('#btnResetShiny')?.addEventListener('click',   () => this.reset());
  }

  getTheoremContent() {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <p><strong>Distribuição Geométrica e Probabilidade Acumulada:</strong></p>
        <p>Cada encontro é um ensaio de Bernoulli independente com probabilidade p = 1/4096 ≈ 0.0244%.</p>
        <p>A probabilidade de encontrar o shiny em até N tentativas é calculada pela distribuição geométrica acumulada:</p>
        <p style="font-family:var(--font-mono);color:var(--accent);">P(encontrar em até N tentativas) = 1 - (1 - p)^N</p>
        <p>Com N = 4.096 (a média esperada), a chance acumulada é de apenas 63.2%. Ou seja, em 36.8% dos casos o jogador terá feito mais de 4.096 tentativas sem encontrar! Isso demonstra que o valor esperado não é o mesmo que probabilidade de sucesso.</p>
      </div>
    `;
  }
}
