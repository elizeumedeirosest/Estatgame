/* Jogo: Viés de Sobrevivência (O Avião de Abraham Wald) */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent } from '../../core/math-utils.js';

export class SurvivorshipBiasGame extends BaseGame {
  constructor() {
    super({
      id: 'vies-sobrevivencia',
      title: 'Viés de Sobrevivência',
      category: 'julgamento',
      subtitle: 'Segunda Guerra Mundial: Os bombardeiros que retornam da missão estão cheios de tiros. Onde você colocará a blindagem extra?'
    });

    this.playerChoice = null; // 'bullet-holes' ou 'clean-spots'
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
          <span class="metric-label">Amostra Analisada</span>
          <span class="metric-value">Apenas Sobreviventes</span>
          <span class="metric-subtext">Aviões que conseguiram pousar na base</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Dados Ausentes</span>
          <span class="metric-value" style="color: #ef4444">100% dos Abatidos</span>
          <span class="metric-subtext">Aviões no fundo do oceano não contam história</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Seu Diagnóstico</span>
          <span class="metric-value" style="color: ${revealed ? (isCorrect ? 'var(--color-success)' : '#ef4444') : 'var(--text-secondary)'}">
            ${!revealed ? 'Pendente' : (isCorrect ? 'Visão de Wald (Correto)' : 'Falácia de Seleção')}
          </span>
          <span class="metric-subtext">${revealed ? (isCorrect ? 'Você blindou os motores e cabine!' : 'Você blindou onde o avião aguenta tiros!') : 'Faça sua escolha abaixo'}</span>
        </div>
      </div>

      <!-- Representação Visual do Avião com Marcas de Tiro -->
      <div style="background: var(--bg-surface-elevated); padding: 24px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; align-items: center; gap: 16px;">
        <span style="font-size: 14px; font-weight: 600;">Relatório de Danos nos Bombardeiros Retornados:</span>

        <svg viewBox="0 0 400 300" style="max-width: 420px; width: 100%; height: auto; filter: drop-shadow(0 4px 12px rgba(0,0,0,0.5));">
          <!-- Corpo do Avião -->
          <path d="M 190 20 Q 200 10 210 20 L 215 120 L 380 160 L 380 180 L 215 170 L 215 250 L 260 275 L 260 290 L 200 280 L 140 290 L 140 275 L 185 250 L 185 170 L 20 180 L 20 160 L 185 120 Z" 
                fill="#1e2433" stroke="#475569" stroke-width="2" />
          <!-- Cabine (Intacta nos sobreviventes) -->
          <ellipse cx="200" cy="50" rx="8" ry="16" fill="#38bdf8" opacity="0.6" />
          <!-- Motores (Intactos nos sobreviventes) -->
          <rect x="130" y="130" width="14" height="30" rx="3" fill="#64748b" />
          <rect x="256" y="130" width="14" height="30" rx="3" fill="#64748b" />

          <!-- Marcas de Tiros (Nas asas e fuselagem central) -->
          <!-- Asas -->
          <circle cx="80" cy="168" r="4" fill="#ef4444" />
          <circle cx="110" cy="165" r="4" fill="#ef4444" />
          <circle cx="290" cy="165" r="4" fill="#ef4444" />
          <circle cx="330" cy="170" r="4" fill="#ef4444" />
          <circle cx="350" cy="172" r="4" fill="#ef4444" />
          <circle cx="60" cy="172" r="4" fill="#ef4444" />
          <!-- Cauda -->
          <circle cx="160" cy="275" r="4" fill="#ef4444" />
          <circle cx="240" cy="275" r="4" fill="#ef4444" />
          <circle cx="200" cy="240" r="4" fill="#ef4444" />
          <!-- Fuselagem -->
          <circle cx="195" cy="190" r="4" fill="#ef4444" />
          <circle cx="205" cy="210" r="4" fill="#ef4444" />
        </svg>

        <div style="display: flex; gap: 20px; font-size: 12px; color: var(--text-secondary);">
          <span style="display: flex; align-items: center; gap: 6px;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: #ef4444; display: inline-block;"></span>
            Marcas de tiros frequentes (Asas e Fuselagem)
          </span>
          <span style="display: flex; align-items: center; gap: 6px;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: #38bdf8; display: inline-block;"></span>
            Locais limpos sem tiros (Motores e Cabine)
          </span>
        </div>
      </div>

      <!-- Decisão -->
      <div style="background: var(--bg-surface-elevated); padding: 18px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 12px; align-items: center;">
        <span style="font-size: 14px; font-weight: 600;">O peso da blindagem é limitado. Onde você ordena reforçar a blindagem?</span>
        <div style="display: flex; gap: 16px; flex-wrap: wrap; justify-content: center;">
          <button class="btn ${playerChoice === 'bullet-holes' ? 'btn-danger' : 'btn-outline'}" id="btnChoiceHoles">
            Blindar onde há mais tiros (Asas e Fuselagem)
          </button>
          <button class="btn ${playerChoice === 'clean-spots' ? 'btn-primary' : 'btn-outline'}" id="btnChoiceClean">
            Blindar onde NÃO há tiros (Motores e Cabine)
          </button>
        </div>
      </div>

      ${this.renderInsights(
        'Intuição inicial dos generais: "Vejam todos esses furos de bala nas asas e na cauda! Precisamos colocar aço e blindagem exatamente ali para proteger nossos aviões!".',
        'A genialidade estatística de Abraham Wald: Os tiros foram distribuídos uniformemente pelo céu. Os aviões que levaram tiros no motor e na cabine <strong>não conseguiram voltar</strong> para serem contados na amostra. Logo, os furos nos sobreviventes mostram exatamente as partes onde o avião <em>consegue levar tiros e continuar voando</em>. A blindagem deve ir onde não há furos!'
      )}
    `;

    root.querySelector('#btnChoiceHoles')?.addEventListener('click', () => this.chooseArmor('bullet-holes'));
    root.querySelector('#btnChoiceClean')?.addEventListener('click', () => this.chooseArmor('clean-spots'));
  }
}
