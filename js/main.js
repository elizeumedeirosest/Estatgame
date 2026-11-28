/* Controlador Principal de Navegação e Estados - EstatGame */

import { CATEGORIES, GAMES } from './registry.js';

class AppController {
  constructor() {
    this.currentCategory = null;
    this.currentGameId = null;
    this.currentGameInstance = null;

    this.elements = {
      navContext: document.getElementById('navContext'),
      navBackBtn: document.getElementById('navBackBtn'),
      homeView: document.getElementById('homeView'),
      categoriesGrid: document.getElementById('categoriesGrid'),
      categoryView: document.getElementById('categoryView'),
      categoryBannerTag: document.getElementById('categoryBannerTag'),
      categoryBannerTitle: document.getElementById('categoryBannerTitle'),
      categoryBannerDesc: document.getElementById('categoryBannerDesc'),
      btnBackToHome: document.getElementById('btnBackToHome'),
      gamesGrid: document.getElementById('gamesGrid'),
      gameView: document.getElementById('gameView'),
      btnBackToCategory: document.getElementById('btnBackToCategory'),
      gameBackCategoryLabel: document.getElementById('gameBackCategoryLabel'),
      gameActiveTitle: document.getElementById('gameActiveTitle'),
      gameActiveSubtitle: document.getElementById('gameActiveSubtitle'),
      gamePlayfield: document.getElementById('gamePlayfield'),
      theoremContent: document.getElementById('theoremContent')
    };

    this.init();
  }

  init() {
    this.renderCategoriesGrid();
    this.bindEvents();
    this.handleRouting();
    window.addEventListener('hashchange', () => this.handleRouting());
  }

  bindEvents() {
    this.elements.btnBackToHome.addEventListener('click', () => {
      window.location.hash = '#/';
    });

    this.elements.btnBackToCategory.addEventListener('click', () => {
      if (this.currentCategory) {
        window.location.hash = `#/${this.currentCategory}`;
      } else {
        window.location.hash = '#/';
      }
    });
  }

  renderCategoriesGrid() {
    const grid = this.elements.categoriesGrid;
    grid.innerHTML = Object.values(CATEGORIES).map(cat => {
      const count = GAMES.filter(g => g.category === cat.id).length;
      return `
        <div class="category-block" data-category="${cat.id}" style="--cat-accent: ${cat.color};">
          <div class="category-icon-box">
            ${cat.iconSvg}
          </div>
          <div class="category-block-info">
            <h3 class="category-block-title">${cat.name}</h3>
            <p class="category-block-desc">${cat.description}</p>
          </div>
          <div class="category-block-footer">
            <span>Explorar jogos</span>
            <span class="category-block-count">${count} jogos &rarr;</span>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.category-block').forEach(block => {
      block.addEventListener('click', () => {
        const catId = block.getAttribute('data-category');
        window.location.hash = `#/${catId}`;
      });
    });
  }

  showHome() {
    this.destroyActiveGame();
    this.currentCategory = null;
    this.currentGameId = null;

    this.elements.homeView.style.display = 'flex';
    this.elements.categoryView.style.display = 'none';
    this.elements.gameView.style.display = 'none';
    this.elements.navContext.style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  showCategory(categoryKey) {
    const cat = CATEGORIES[categoryKey];
    if (!cat) {
      this.showHome();
      return;
    }

    this.destroyActiveGame();
    this.currentCategory = categoryKey;
    this.currentGameId = null;

    this.elements.homeView.style.display = 'none';
    this.elements.categoryView.style.display = 'flex';
    this.elements.gameView.style.display = 'none';
    this.elements.navContext.style.display = 'flex';

    this.elements.categoryBannerTitle.textContent = cat.name;
    this.elements.categoryBannerDesc.textContent = cat.description;
    this.elements.categoryBannerTag.textContent = `Categoria • ${cat.name}`;

    const catGames = GAMES.filter(g => g.category === categoryKey);
    this.elements.gamesGrid.innerHTML = catGames.map(game => `
      <div class="game-item-card" data-game-id="${game.id}">
        <div class="game-item-header">
          <h3 class="game-item-title">${game.title}</h3>
          <span class="game-item-badge">${game.badge}</span>
        </div>
        <p class="game-item-desc">${game.description}</p>
        <div class="game-item-cta">
          <span>Jogar agora</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </div>
      </div>
    `).join('');

    this.elements.gamesGrid.querySelectorAll('.game-item-card').forEach(card => {
      card.addEventListener('click', () => {
        const gId = card.getAttribute('data-game-id');
        window.location.hash = `#/${categoryKey}/${gId}`;
      });
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  showGame(categoryKey, gameId) {
    const gameMeta = GAMES.find(g => g.id === gameId);
    if (!gameMeta) {
      this.showCategory(categoryKey);
      return;
    }

    this.destroyActiveGame();
    this.currentCategory = categoryKey;
    this.currentGameId = gameId;

    this.elements.homeView.style.display = 'none';
    this.elements.categoryView.style.display = 'none';
    this.elements.gameView.style.display = 'flex';
    this.elements.navContext.style.display = 'flex';

    const cat = CATEGORIES[categoryKey];
    this.elements.gameBackCategoryLabel.textContent = `Voltar para ${cat?.name || 'Jogos'}`;
    this.elements.gameActiveTitle.textContent = gameMeta.title;
    this.elements.gameActiveSubtitle.textContent = gameMeta.description;

    // Instancia o jogo
    this.currentGameInstance = gameMeta.create();
    this.currentGameInstance.mount(this.elements.gamePlayfield);

    // Injeta a Solução & Teorema Matemático na subseção dedicada
    this.elements.theoremContent.innerHTML = this.currentGameInstance.getTheoremContent();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  destroyActiveGame() {
    if (this.currentGameInstance) {
      this.currentGameInstance.destroy();
      this.currentGameInstance = null;
    }
  }

  handleRouting() {
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (!hash) {
      this.showHome();
      return;
    }

    const parts = hash.split('/');
    const cat = parts[0];
    const gameId = parts[1];

    if (CATEGORIES[cat]) {
      if (gameId) {
        this.showGame(cat, gameId);
      } else {
        this.showCategory(cat);
      }
    } else {
      this.showHome();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new AppController();
});
