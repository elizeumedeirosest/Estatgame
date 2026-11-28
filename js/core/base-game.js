/* Classe Base para Jogos e Paradoxos */

export class BaseGame {
  constructor(metadata) {
    this.id = metadata.id;
    this.title = metadata.title;
    this.category = metadata.category;
    this.subtitle = metadata.subtitle;
    this.container = null;
  }

  /**
   * Ponto de entrada chamado ao carregar o jogo na interface
   */
  mount(container) {
    this.container = container;
    this.render();
  }

  /**
   * Ponto de limpeza chamado ao trocar para outro jogo
   */
  destroy() {
    this.container = null;
  }

  /**
   * Renderiza a estrutura básica com métricas, área do jogo e explicação
   */
  render() {
    throw new Error('Método render() deve ser implementado pelo jogo.');
  }

  /**
   * Helper para renderizar a caixa de intuição vs realidade
   */
  renderInsights(intuitionText, realityText) {
    return `
      <div class="insight-grid">
        <div class="insight-card intuition">
          <div class="insight-header">
            <span>Intuição Comum</span>
          </div>
          <div class="insight-body">${intuitionText}</div>
        </div>
        <div class="insight-card reality">
          <div class="insight-header">
            <span>Realidade Matemática</span>
          </div>
          <div class="insight-body">${realityText}</div>
        </div>
      </div>
    `;
  }
}
