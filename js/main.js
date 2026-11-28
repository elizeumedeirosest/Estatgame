/* Controlador Principal da Aplicação */

import { CATEGORIES, GAMES } from './registry.js';

class AppController {
  constructor() {
    this.currentCategory = 'ilusoes';
    this.currentGameInstance = null;
    this.currentGameId = null;

    this.elements = {
      categoryNav: document.getElementById('categoryNav'),
      gamesShelf: document.getElementById('gamesShelf'),
      stageTitle: document.getElementById('stageTitle'),
      stageSubtitle: document.getElementById('stageSubtitle'),
      stageContent: document.getElementById('stageContent')
    };

    this.init();
  }

  init() {
    this.setupCategoryNav();
    this.handleRouting();
    window.addEventListener('hashchange', () => this.handleRouting());
  }

  setupCategoryNav() {
    const tabs = this.elements.categoryNav.querySelectorAll('.category-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const cat = tab.getAttribute('data-category');
        this.selectCategory(cat);
      });
    });
  }

  selectCategory(categoryKey) {
    if (!CATEGORIES[categoryKey]) return;

    this.currentCategory = categoryKey;

    // Atualiza classes ativas nas abas
    const tabs = this.elements.categoryNav.querySelectorAll('.category-tab');
    tabs.forEach(t => {
      t.classList.toggle('active', t.getAttribute('data-category') === categoryKey);
    });

    // Renderiza a prateleira de jogos da categoria
    this.renderShelf();

    // Seleciona o primeiro jogo da categoria por padrão se o jogo atual não for dela
    const categoryGames = GAMES.filter(g => g.category === categoryKey);
    if (categoryGames.length > 0) {
      const alreadyInCat = categoryGames.some(g => g.id === this.currentGameId);
      if (!alreadyInCat) {
        this.loadGame(categoryGames[0].id);
      }
    }
  }

  renderShelf() {
    const shelf = this.elements.gamesShelf;
    const filteredGames = GAMES.filter(g => g.category === this.currentCategory);

    shelf.innerHTML = filteredGames.map(game => `
      <div class="game-card ${game.id === this.currentGameId ? 'active' : ''}" data-game-id="${game.id}">
        <div class="game-card-header">
          <span class="game-card-title">${game.title}</span>
          <span class="game-card-badge">${game.badge}</span>
        </div>
        <p class="game-card-desc">${game.description}</p>
      </div>
    `).join('');

    shelf.querySelectorAll('.game-card').forEach(card => {
      card.addEventListener('click', () => {
        const gameId = card.getAttribute('data-game-id');
        this.loadGame(gameId);
      });
    });
  }

  loadGame(gameId) {
    const gameMeta = GAMES.find(g => g.id === gameId);
    if (!gameMeta) return;

    // Se estiver em outra categoria, sincroniza a categoria
    if (gameMeta.category !== this.currentCategory) {
      this.selectCategory(gameMeta.category);
    }

    // Desmonta jogo anterior se houver
    if (this.currentGameInstance) {
      this.currentGameInstance.destroy();
      this.currentGameInstance = null;
    }

    this.currentGameId = gameId;

    // Atualiza cabeçalho do palco
    this.elements.stageTitle.textContent = gameMeta.title;
    this.elements.stageSubtitle.textContent = gameMeta.description;

    // Instancia e monta novo jogo
    this.currentGameInstance = gameMeta.create();
    this.currentGameInstance.mount(this.elements.stageContent);

    // Atualiza estado visual no shelf
    const cards = this.elements.gamesShelf.querySelectorAll('.game-card');
    cards.forEach(c => {
      c.classList.toggle('active', c.getAttribute('data-game-id') === gameId);
    });

    // Atualiza hash da URL sem scroll
    history.replaceState(null, '', `#/${gameMeta.category}/${gameId}`);
  }

  handleRouting() {
    const hash = window.location.hash.replace(/^#\/?/, '');
    if (hash) {
      const parts = hash.split('/');
      const cat = parts[0];
      const gameId = parts[1];

      if (CATEGORIES[cat]) {
        this.currentCategory = cat;
        this.selectCategory(cat);
        if (gameId && GAMES.some(g => g.id === gameId)) {
          this.loadGame(gameId);
          return;
        }
      }
    }

    // Fallback padrão: Monty Hall
    this.selectCategory('ilusoes');
    this.loadGame('monty-hall');
  }
}

// Inicializa a aplicação ao carregar o DOM
document.addEventListener('DOMContentLoaded', () => {
  new AppController();
});
