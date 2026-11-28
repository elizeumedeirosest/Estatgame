/* Jogo: Viés de Sobrevivência (O Avião de Wald) - Visual e Decisivo */
import { BaseGame } from '../../core/base-game.js';

export class SurvivorshipBiasGame extends BaseGame {
  constructor() {
    super({
      id: 'vies-sobrevivencia',
      title: 'Viés de Sobrevivência',
      category: 'julgamento',
      subtitle: 'Segunda Guerra Mundial: Os aviões que retornam têm marcas de tiros. Onde você colocará a blindagem extra?'
    });

    this.playerChoice = null;
    this.revealed = false;
  }

  mount(container) {
    super.mount(container);
    this.playerChoice = null;
    this.revealed = false;
    this.updateUI();
  }

  chooseArmor(choice) {
    this.playerChoice = choice;
    this.revealed = true;
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="survivorRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('survivorRoot');
    if (!root) return;

    const { playerChoice, revealed } = this;
    const isCorrect = playerChoice === 'clean-spots';

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Amostra Disponível</span>
          <span class="metric-value">Apenas Sobreviventes</span>
          <span class="metric-subtext">Aviões que conseguiram pousar de volta</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Dados Ocultos</span>
          <span class="metric-value" style="color: #ef4444;">100% dos Abatidos</span>
          <span class="metric-subtext">Aviões destruídos não foram catalogados</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Seu Diagnóstico</span>
          <span class="metric-value" style="color: ${revealed ? (isCorrect ? '#10b981' : '#ef4444') : 'var(--text-muted)'};">
            ${!revealed ? 'Aguardando Ordem' : (isCorrect ? 'Decisão Brilhante (Correto)' : 'Falácia de Seleção')}
          </span>
          <span class="metric-subtext">${revealed ? (isCorrect ? 'Você blindou os motores e a cabine!' : 'Você blindou onde o avião aguenta tiros!') : 'Escolha abaixo'}</span>
        </div>
      </div>

      <!-- Representação Gráfica Nobre do Avião -->
      <div class="airplane-arena">
        <div class="airplane-frame">
          <svg viewBox="0 0 400 300" style="max-width: 440px; width: 100%; height: auto; filter: drop-shadow(0 6px 20px rgba(0,0,0,0.8));">
            <!-- Fuselagem e Asas -->
            <path d="M 190 20 Q 200 10 210 20 L 215 120 L 380 160 L 380 180 L 215 170 L 215 250 L 260 275 L 260 290 L 200 280 L 140 290 L 140 275 L 185 250 L 185 170 L 20 180 L 20 160 L 185 120 Z" 
                  fill="#141a29" stroke="#334155" stroke-width="2.5" />
            <!-- Cabine de Vidro -->
            <ellipse cx="200" cy="50" rx="8" ry="16" fill="#38bdf8" opacity="0.75" />
            <!-- Motores -->
            <rect x="126" y="128" width="16" height="34" rx="4" fill="#475569" stroke="#64748b" stroke-width="1.5" />
            <rect x="258" y="128" width="16" height="34" rx="4" fill="#475569" stroke="#64748b" stroke-width="1.5" />

            <!-- Marcas de Tiros em Vermelho (Asas e Cauda) -->
            <circle cx="80" cy="168" r="4.5" fill="#ef4444" stroke="#ffffff" stroke-width="1" />
            <circle cx="110" cy="165" r="4.5" fill="#ef4444" stroke="#ffffff" stroke-width="1" />
            <circle cx="290" cy="165" r="4.5" fill="#ef4444" stroke="#ffffff" stroke-width="1" />
            <circle cx="330" cy="170" r="4.5" fill="#ef4444" stroke="#ffffff" stroke-width="1" />
            <circle cx="350" cy="172" r="4.5" fill="#ef4444" stroke="#ffffff" stroke-width="1" />
            <circle cx="60" cy="172" r="4.5" fill="#ef4444" stroke="#ffffff" stroke-width="1" />
            <circle cx="160" cy="275" r="4.5" fill="#ef4444" stroke="#ffffff" stroke-width="1" />
            <circle cx="240" cy="275" r="4.5" fill="#ef4444" stroke="#ffffff" stroke-width="1" />
            <circle cx="200" cy="240" r="4.5" fill="#ef4444" stroke="#ffffff" stroke-width="1" />
            <circle cx="195" cy="190" r="4.5" fill="#ef4444" stroke="#ffffff" stroke-width="1" />
            <circle cx="205" cy="210" r="4.5" fill="#ef4444" stroke="#ffffff" stroke-width="1" />
          </svg>
        </div>

        <div style="display: flex; gap: 24px; font-size: 13px; font-weight: 600;">
          <span style="display: flex; align-items: center; gap: 8px;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: #ef4444;"></span>
            <span style="color: #fca5a5;">Marcas de bala frequentes (Asas e Cauda)</span>
          </span>
          <span style="display: flex; align-items: center; gap: 8px;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: #38bdf8;"></span>
            <span style="color: #7dd3fc;">Locais intactos (Motores e Cabine)</span>
          </span>
        </div>
      </div>

      <!-- Decisão do Jogador -->
      <div class="game-controls">
        <button class="btn ${playerChoice === 'bullet-holes' ? 'btn-danger' : 'btn-outline'}" id="btnChoiceHoles">
          Blindar onde há furos de tiros (Asas e Cauda)
        </button>
        <button class="btn ${playerChoice === 'clean-spots' ? 'btn-gold' : 'btn-primary'}" id="btnChoiceClean">
          Blindar onde NÃO há furos (Motores e Cabine)
        </button>
      </div>
    `;

    root.querySelector('#btnChoiceHoles')?.addEventListener('click', () => this.chooseArmor('bullet-holes'));
    root.querySelector('#btnChoiceClean')?.addEventListener('click', () => this.chooseArmor('clean-spots'));
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>A Solução Estatística de Abraham Wald (Statistical Research Group, Columbia):</strong></p>
        <p>No comando militar da 2ª Guerra Mundial, os oficiais queriam blindar as áreas com mais furos de bala. O matemático Abraham Wald interveio com um raciocínio que revolucionou a análise de dados:</p>
        <p>Os tiros são distribuídos uniformemente pelo fogo antiaéreo inimigo. Os aviões inspecionados eram <strong>somente os que conseguiram voltar vivos para a base</strong>. Se eles voltaram com furos nas asas, significa que <em>o avião suporta ser alvejado nas asas sem cair</em>.</p>
        <p>Onde estão os furos nos motores e na cabine? <strong>Estão no fundo do oceano</strong>, porque os aviões atingidos nesses locais críticos foram abatidos e nunca voltaram para a contagem da amostra!</p>
        <p>Portanto, a blindagem deve ser aplicada exatamente onde não há furos nos sobreviventes.</p>
      </div>
    `;
  }
}
