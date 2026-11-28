/* Controlador Principal e Efeitos Visuais - EstatGame */

import { CATEGORIES, GAMES } from './registry.js';

class AppController {
  constructor() {
    this.currentCategory = null;
    this.currentGameId = null;
    this.currentGameInstance = null;

    this.elements = {
      // Header & Drawer
      btnHamburger: document.getElementById('btnHamburger'),
      categoryDrawer: document.getElementById('categoryDrawer'),
      drawerOverlay: document.getElementById('drawerOverlay'),
      btnDrawerClose: document.getElementById('btnDrawerClose'),
      drawerNav: document.getElementById('drawerNav'),

      // Help Modal
      btnCategoryHelp: document.getElementById('btnCategoryHelp'),
      helpModalOverlay: document.getElementById('helpModalOverlay'),
      btnHelpModalClose: document.getElementById('btnHelpModalClose'),
      helpModalTitle: document.getElementById('helpModalTitle'),
      helpModalBody: document.getElementById('helpModalBody'),

      // Views
      homeView: document.getElementById('homeView'),
      categoriesPyramid: document.getElementById('categoriesPyramid'),

      categoryView: document.getElementById('categoryView'),
      categoryStripIcon: document.getElementById('categoryStripIcon'),
      categoryStripTitle: document.getElementById('categoryStripTitle'),
      gamesGrid: document.getElementById('gamesGrid'),

      gameView: document.getElementById('gameView'),
      btnBackToCategory: document.getElementById('btnBackToCategory'),
      btnGameHelp: document.getElementById('btnGameHelp'),
      gameBackCategoryLabel: document.getElementById('gameBackCategoryLabel'),
      gameActiveTitle: document.getElementById('gameActiveTitle'),
      gameActiveDesc: document.getElementById('gameActiveDesc'),
      gamePlayfield: document.getElementById('gamePlayfield'),
      theoremSection: document.getElementById('theoremSection'),
      theoremContent: document.getElementById('theoremContent')
    };

    this.init();
  }

  init() {
    this.initBackgroundParticles();
    this.renderDrawer();
    this.renderHomeCategories();
    this.bindEvents();
    this.handleRouting();
    window.addEventListener('hashchange', () => this.handleRouting());
  }

  /* --------------------------------------------------------------------------
     Canvas de Partículas Tecnológicas Interativo (Fundo)
     -------------------------------------------------------------------------- */
  initBackgroundParticles() {
    const canvas = document.getElementById('bgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W = canvas.width  = window.innerWidth;
    let H = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    });

    /* Partículas minimalistas: pequenas, lentas, sem linhas neon */
    const count = Math.min(28, Math.floor((W * H) / 36000));
    const pts = Array.from({ length: count }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      r:  Math.random() * 1.2 + 0.4,
      a:  Math.random() * 0.3 + 0.08
    }));

    function draw() {
      ctx.clearRect(0, 0, W, H);

      /* Nebulosa suave: gradiente radial no centro */
      const gx = W / 2;
      const gy = H * 0.42;
      const gr = Math.max(W, H) * 0.72;
      const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      grad.addColorStop(0,   'rgba(217, 119, 87, 0.05)');
      grad.addColorStop(0.45,'rgba(201, 147, 58, 0.025)');
      grad.addColorStop(1,   'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      /* Pontos muito sutis */
      for (const p of pts) {
        p.x = (p.x + p.vx + W) % W;
        p.y = (p.y + p.vy + H) % H;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(148, 163, 184, ${p.a})`;
        ctx.fill();
      }

      requestAnimationFrame(draw);
    }
    draw();
  }

  /* --------------------------------------------------------------------------
     Drawer & Modais
     -------------------------------------------------------------------------- */
  renderDrawer() {
    const nav = this.elements.drawerNav;
    nav.innerHTML = Object.values(CATEGORIES).map(cat => `
      <a href="#/${cat.id}" class="drawer-item" data-drawer-cat="${cat.id}" style="--cat-accent: ${cat.color};">
        <div class="drawer-item-icon">${cat.iconSvg}</div>
        <span>${cat.name}</span>
      </a>
    `).join('');

    nav.querySelectorAll('.drawer-item').forEach(item => {
      item.addEventListener('click', () => {
        this.closeDrawer();
      });
    });
  }

  openDrawer() {
    this.elements.categoryDrawer.classList.add('open');
    this.elements.drawerOverlay.classList.add('open');
  }

  closeDrawer() {
    this.elements.categoryDrawer.classList.remove('open');
    this.elements.drawerOverlay.classList.remove('open');
  }

  openHelpModal() {
    const cat = CATEGORIES[this.currentCategory];
    if (!cat) return;

    this.elements.helpModalTitle.textContent = `${cat.name} • Sobre a Categoria`;
    
    const games = GAMES.filter(g => g.category === this.currentCategory);
    this.elements.helpModalBody.innerHTML = `
      <p style="margin-bottom: 16px;">${cat.description}</p>
      <h4 style="font-size: 14px; font-weight: 700; color: #ffffff; margin-bottom: 8px;">Jogos inclusos:</h4>
      <ul style="padding-left: 20px; display: flex; flex-direction: column; gap: 8px;">
        ${games.map(g => `
          <li><strong>${g.title}:</strong> ${g.description}</li>
        `).join('')}
      </ul>
    `;

    this.elements.helpModalOverlay.classList.add('open');
  }

  openGameHelpModal() {
    const gameMeta = GAMES.find(g => g.id === this.currentGameId);
    const cat = CATEGORIES[this.currentCategory];
    if (!gameMeta) return;

    this.elements.helpModalTitle.textContent = `${gameMeta.title}`;
    const subtitle = this.currentGameInstance?.subtitle || gameMeta.description;
    this.elements.helpModalBody.innerHTML = `
      <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: ${cat?.color || 'var(--accent)'}; font-weight: 700; margin-bottom: 10px;">
        Categoria: ${cat?.name || ''}
      </p>
      <p style="margin-bottom: 12px;">${subtitle}</p>
      <p style="color: var(--text-muted); font-size: 13px;">Explore a simulação abaixo e confira a seção <strong>A Solução Matemática &amp; Teorema</strong> ao final da página.</p>
    `;

    this.elements.helpModalOverlay.classList.add('open');
  }

  closeHelpModal() {
    this.elements.helpModalOverlay.classList.remove('open');
  }

  bindEvents() {
    this.elements.btnHamburger.addEventListener('click', () => this.openDrawer());
    this.elements.btnDrawerClose.addEventListener('click', () => this.closeDrawer());
    this.elements.drawerOverlay.addEventListener('click', () => this.closeDrawer());

    this.elements.btnCategoryHelp?.addEventListener('click', () => this.openHelpModal());
    this.elements.btnGameHelp?.addEventListener('click', () => this.openGameHelpModal());
    this.elements.btnHelpModalClose?.addEventListener('click', () => this.closeHelpModal());
    this.elements.helpModalOverlay?.addEventListener('click', (e) => {
      if (e.target === this.elements.helpModalOverlay) this.closeHelpModal();
    });

    this.elements.btnBackToCategory?.addEventListener('click', () => {
      if (this.currentCategory) {
        window.location.hash = `#/${this.currentCategory}`;
      } else {
        window.location.hash = '#/';
      }
    });
  }

  /* --------------------------------------------------------------------------
     Home: Pirâmide 3x2 de Categorias Limpas (Símbolo + Nome + Seta)
     -------------------------------------------------------------------------- */
  renderHomeCategories() {
    const pyramid = this.elements.categoriesPyramid;
    const cats = Object.values(CATEGORIES);

    const row1 = cats.slice(0, 3); // Ilusões, Sorte, Julgamento
    const row2 = cats.slice(3, 5); // Estratégia, Caos (nas frestas)

    pyramid.innerHTML = `
      <!-- Primeira linha: 3 categorias -->
      <div class="pyramid-row">
        ${row1.map(cat => this.buildCleanCategoryCard(cat)).join('')}
      </div>

      <!-- Segunda linha: 2 categorias intercaladas -->
      <div class="pyramid-row">
        ${row2.map(cat => this.buildCleanCategoryCard(cat)).join('')}
      </div>
    `;

    pyramid.querySelectorAll('.clean-cat-card').forEach(card => {
      card.addEventListener('click', () => {
        const catId = card.getAttribute('data-cat');
        window.location.hash = `#/${catId}`;
      });
    });
  }

  buildCleanCategoryCard(cat) {
    return `
      <div class="clean-cat-card" data-cat="${cat.id}" style="--cat-accent: ${cat.color};">
        <div class="clean-cat-icon">
          ${cat.iconSvg}
        </div>
        <span class="clean-cat-name">${cat.name}</span>
        <div class="clean-cat-arrow">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </div>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     Category View: Faixa com Símbolo + Nome + Botões | Cards de Jogos Limpos
     -------------------------------------------------------------------------- */
  showCategory(categoryKey) {
    const cat = CATEGORIES[categoryKey];
    if (!cat) {
      this.showHome();
      return;
    }

    this.destroyActiveGame();
    document.body.removeAttribute('data-game-theme');
    this.currentCategory = categoryKey;
    this.currentGameId = null;

    this.elements.homeView.style.display = 'none';
    this.elements.categoryView.style.display = 'flex';
    this.elements.gameView.style.display = 'none';

    // Top Strip
    this.elements.categoryStripTitle.textContent = cat.name;
    this.elements.categoryStripIcon.innerHTML = cat.iconSvg;
    this.elements.categoryStripIcon.style.color = cat.color;

    // Jogos Limpos (Símbolo SVG + Nome + Seta)
    const catGames = GAMES.filter(g => g.category === categoryKey);
    this.elements.gamesGrid.innerHTML = catGames.map(game => `
      <div class="clean-game-card" data-game-id="${game.id}" style="--game-icon-color: ${game.iconColor || cat.color};">
        <div class="clean-game-icon">${game.iconSvg || game.icon}</div>
        <span class="clean-game-title">${game.title}</span>
        <div class="clean-game-arrow">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </div>
      </div>
    `).join('');

    this.elements.gamesGrid.querySelectorAll('.clean-game-card').forEach(card => {
      card.addEventListener('click', () => {
        const gId = card.getAttribute('data-game-id');
        window.location.hash = `#/${categoryKey}/${gId}`;
      });
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* --------------------------------------------------------------------------
     Game View: Palco Focado + Teorema Dedicado
     -------------------------------------------------------------------------- */
  showGame(categoryKey, gameId) {
    const gameMeta = GAMES.find(g => g.id === gameId);
    if (!gameMeta) {
      this.showCategory(categoryKey);
      return;
    }

    this.destroyActiveGame();
    document.body.removeAttribute('data-game-theme');
    this.currentCategory = categoryKey;
    this.currentGameId = gameId;

    this.elements.homeView.style.display = 'none';
    this.elements.categoryView.style.display = 'none';
    this.elements.gameView.style.display = 'flex';

    const cat = CATEGORIES[categoryKey];
    this.elements.gameBackCategoryLabel.textContent = `Voltar para ${cat?.name || 'Jogos'}`;
    this.elements.gameActiveTitle.textContent = gameMeta.title;
    if (this.elements.gameActiveDesc) {
      this.elements.gameActiveDesc.textContent = gameMeta.description;
    }
    this.elements.gamePlayfield.setAttribute('data-game-theme', gameId);
    this.elements.theoremSection?.setAttribute('data-game-theme', gameId);
    document.body.setAttribute('data-game-theme', gameId);

    // Instancia e monta o jogo
    this.currentGameInstance = gameMeta.create();
    this.currentGameInstance.mount(this.elements.gamePlayfield);

    // Injeta Teorema na subseção dedicada
    this.elements.theoremContent.innerHTML = this.currentGameInstance.getTheoremContent();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  showHome() {
    this.destroyActiveGame();
    document.body.removeAttribute('data-game-theme');
    this.currentCategory = null;
    this.currentGameId = null;

    this.elements.homeView.style.display = 'flex';
    this.elements.categoryView.style.display = 'none';
    this.elements.gameView.style.display = 'none';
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
