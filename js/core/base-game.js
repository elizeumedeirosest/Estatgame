/* Classe Base para Jogos e Paradoxos - EstatGame */

export class BaseGame {
  constructor(metadata) {
    this.id = metadata.id;
    this.title = metadata.title;
    this.category = metadata.category;
    this.subtitle = metadata.subtitle;
    this.container = null;
  }

  /**
   * Chamado pelo AppController para carregar o jogo
   */
  mount(container) {
    this.container = container;
    this.render();
  }

  /**
   * Limpeza de listeners ou loops de animação
   */
  destroy() {
    this.container = null;
  }

  /**
   * Renderiza a área exclusiva de jogo
   */
  render() {
    throw new Error('Método render() deve ser implementado pelo jogo.');
  }

  /**
   * Retorna a explicação matemática/teorema para a subseção inferior
   */
  getTheoremContent() {
    return `
      <p style="color: var(--text-body);">Este experimento demonstra a divergência entre a intuição probabilística imediata e a estrutura formal do espaço amostral.</p>
    `;
  }
}
