/* Classe Base para Jogos e Paradoxos - EstatGame */

export class BaseGame {
  constructor(metadata) {
    this.id = metadata.id;
    this.title = metadata.title;
    this.category = metadata.category;
    this.subtitle = metadata.subtitle;
    this.container = null;
  }

  mount(container) {
    this.container = container;
    this.render();
  }

  destroy() {
    this.container = null;
  }

  render() {
    throw new Error('Método render() deve ser implementado pelo jogo.');
  }

  /**
   * Helper seguro de retrocompatibilidade para jogos que chamam renderInsights
   */
  renderInsights(intuitionText, realityText) {
    return '';
  }

  /**
   * Retorna a explicação matemática e o teorema para a subseção dedicada
   */
  getTheoremContent() {
    return `
      <p style="color: var(--text-body);">Este experimento demonstra como a intuição humana comum diverge da estrutura matemática real do espaço amostral.</p>
    `;
  }
}
