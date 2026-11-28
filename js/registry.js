/* Catálogo de Categorias e Jogos - EstatGame */

// Ilusões
import { MontyHallGame }         from './games/ilusoes/monty-hall.js';
import { BirthdayParadoxGame }   from './games/ilusoes/aniversarios.js';
import { TwoChildrenGame }       from './games/ilusoes/dois-filhos.js';
import { TwoEnvelopesGame }      from './games/ilusoes/dois-envelopes.js';

// Sorte
import { GamblersFallacyGame }   from './games/sorte/falacia-jogador.js';
import { SaintPetersburgGame }   from './games/sorte/sao-petersburgo.js';
import { IntransitiveDiceGame }  from './games/sorte/dados-nao-transitivos.js';
import { LotteryGame }           from './games/sorte/loteria.js';
import { PokemonShinyGame }      from './games/sorte/pokemon-shiny.js';

// Julgamento
import { SurvivorshipBiasGame }  from './games/julgamento/vies-sobrevivencia.js';
import { SimpsonsParadoxGame }   from './games/julgamento/paradoxo-simpson.js';
import { RegressionToMeanGame }  from './games/julgamento/regressao-media.js';
import { MedicalTestGame }       from './games/julgamento/teste-medico.js';
import { GermanTankGame }        from './games/julgamento/tanques-alemaes.js';

// Estratégia
import { PrisonersDilemmaGame }  from './games/estrategia/dilema-prisioneiros.js';
import { SecretaryProblemGame }  from './games/estrategia/secretaria.js';
import { GamblersRuinGame }      from './games/estrategia/ruina-jogador.js';

// Caos
import { GaltonBoardGame }       from './games/caos/galton.js';
import { PolyaUrnGame }          from './games/caos/urna-polya.js';
import { CouponCollectorGame }   from './games/caos/colecionador-cupons.js';

export const CATEGORIES = {
  ilusoes: {
    id: 'ilusoes',
    name: 'Ilusões',
    color: '#f59e0b',
    description: 'Problemas clássicos onde a intuição inicial humana falha de forma espetacular. O espaço amostral reserva surpresas matemáticas que desafiam o bom senso.',
    iconSvg: `
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    `
  },
  sorte: {
    id: 'sorte',
    name: 'Sorte',
    color: '#10b981',
    description: 'A natureza da probabilidade pura, independência estatística, expectativa matemática e a falsa crença de que eventos passados influenciam moedas e dados.',
    iconSvg: `
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="9"/>
        <path d="M12 7v5l3 3"/>
      </svg>
    `
  },
  julgamento: {
    id: 'julgamento',
    name: 'Julgamento',
    color: '#6366f1',
    description: 'Armadilhas na interpretação de dados do mundo real. Da blindagem de bombardeiros da 2ª Guerra Mundial até testes laboratoriais e ilusões de treinamento esportivo.',
    iconSvg: `
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/>
        <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/>
        <path d="M7 21h10"/>
        <path d="M12 3v18"/>
        <path d="M3 7h18"/>
      </svg>
    `
  },
  estrategia: {
    id: 'estrategia',
    name: 'Estratégia',
    color: '#fb923c',
    description: 'Teoria dos jogos e tomada de decisões sob incerteza. Equilíbrios de cooperação, traição e a matemática para encontrar o momento ótimo de parar.',
    iconSvg: `
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 2a3 3 0 0 0-3 3c0 .87.37 1.66.97 2.2L8 16h8l-1.97-8.8A3 3 0 0 0 15 5a3 3 0 0 0-3-3Z"/>
        <path d="M6 20h12v2H6z"/>
      </svg>
    `
  },
  caos: {
    id: 'caos',
    name: 'Caos',
    color: '#c084fc',
    description: 'Processos estocásticos onde colisões imprevisíveis geram ordem determinística (Curva Normal) ou onde pequenos acidentes históricos congelam o futuro (Urna de Pólya).',
    iconSvg: `
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M4 12a8 8 0 0 1 14.93-4"/>
        <path d="M20 12a8 8 0 0 1-14.93 4"/>
        <circle cx="12" cy="12" r="2"/>
      </svg>
    `
  }
};

export const GAMES = [
  // Ilusões
  {
    id: 'monty-hall',
    category: 'ilusoes',
    title: 'Monty Hall',
    iconColor: '#f59e0b',
    description: 'A clássica escolha entre 3 portas. Vale a pena trocar?',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <rect x="2" y="6" width="6" height="16" rx="1"/>
      <rect x="9" y="6" width="6" height="16" rx="1"/>
      <rect x="16" y="6" width="6" height="16" rx="1"/>
      <circle cx="5" cy="14" r="1" fill="currentColor"/>
      <circle cx="12" cy="14" r="1" fill="currentColor"/>
      <circle cx="19" cy="14" r="1" fill="currentColor"/>
    </svg>`,
    create: () => new MontyHallGame()
  },
  {
    id: 'aniversarios',
    category: 'ilusoes',
    title: 'Paradoxo dos Aniversários',
    iconColor: '#fb7185',
    description: 'Apenas 23 pessoas bastam para 50% de mesma data.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <rect x="3" y="4" width="18" height="18" rx="2"/>
      <path d="M16 2v4M8 2v4M3 10h18"/>
      <circle cx="12" cy="16" r="2" fill="currentColor" opacity="0.6"/>
    </svg>`,
    create: () => new BirthdayParadoxGame()
  },
  {
    id: 'dois-filhos',
    category: 'ilusoes',
    title: 'Dois Filhos',
    iconColor: '#38bdf8',
    description: 'Pelo menos um é menino: por que a chance de 2 meninos é só 1/3?',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <circle cx="8" cy="8" r="3"/>
      <path d="M4 20c0-3.31 1.79-6 4-6s4 2.69 4 6"/>
      <circle cx="16" cy="8" r="3"/>
      <path d="M12 20c0-3.31 1.79-6 4-6s4 2.69 4 6"/>
    </svg>`,
    create: () => new TwoChildrenGame()
  },
  {
    id: 'dois-envelopes',
    category: 'ilusoes',
    title: 'Dois Envelopes',
    iconColor: '#eab308',
    description: 'Um envelope contém o dobro do outro. Trocar sempre é ilusão?',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <rect x="3" y="7" width="18" height="13" rx="2"/>
      <path d="m3 7 9 7 9-7"/>
      <path d="M7 4h10"/>
    </svg>`,
    create: () => new TwoEnvelopesGame()
  },

  // Sorte
  {
    id: 'falacia-jogador',
    category: 'sorte',
    title: 'Falácia do Jogador',
    iconColor: '#10b981',
    description: 'Após 5 caras seguidas, a moeda precisa dar coroa?',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <circle cx="12" cy="12" r="9"/>
      <path d="M12 7v5l3 3"/>
      <circle cx="12" cy="12" r="2" fill="currentColor" opacity="0.5"/>
    </svg>`,
    create: () => new GamblersFallacyGame()
  },
  {
    id: 'sao-petersburgo',
    category: 'sorte',
    title: 'São Petersburgo',
    iconColor: '#f43f5e',
    description: 'Prêmio com retorno esperado infinito e utilidade humana real.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <path d="M4 20v-4l4-4 4 4 4-8 4 4"/>
      <path d="M4 20h16"/>
    </svg>`,
    create: () => new SaintPetersburgGame()
  },
  {
    id: 'dados-nao-transitivos',
    category: 'sorte',
    title: 'Dados de Efron',
    iconColor: '#fb923c',
    description: 'Ciclo pedra-papel-tesoura: quem joga primeiro sempre perde.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <rect x="3" y="3" width="18" height="18" rx="3"/>
      <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/>
      <circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/>
      <circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/>
      <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/>
    </svg>`,
    create: () => new IntransitiveDiceGame()
  },
  {
    id: 'loteria',
    category: 'sorte',
    title: 'Loteria',
    iconColor: '#eab308',
    description: 'Escolha 6 números e veja sua chance real de ganhar.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <circle cx="12" cy="12" r="9"/>
      <path d="M9 12h6M12 9v6"/>
      <circle cx="12" cy="12" r="3" fill="currentColor" opacity="0.3"/>
    </svg>`,
    create: () => new LotteryGame()
  },
  {
    id: 'pokemon-shiny',
    category: 'sorte',
    title: 'Pokémon Shiny',
    iconColor: '#ff6b35',
    description: 'A chance de encontrar um Pikachu shiny é de 1 em 4096.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <path d="M12 2l2.5 7.5H22l-6.5 4.5 2.5 7.5L12 17l-6 4.5 2.5-7.5L3 9.5h7.5z"/>
    </svg>`,
    create: () => new PokemonShinyGame()
  },

  // Julgamento
  {
    id: 'vies-sobrevivencia',
    category: 'julgamento',
    title: 'Viés de Sobrevivência',
    iconColor: '#38bdf8',
    description: 'Onde blindar os aviões da 2ª Guerra Mundial? A sacada de Wald.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <path d="M12 3c0 0-6 3-6 9s6 9 6 9 6-3 6-9-6-9-6-9Z"/>
      <path d="M6 12h12"/>
    </svg>`,
    create: () => new SurvivorshipBiasGame()
  },
  {
    id: 'paradoxo-simpson',
    category: 'julgamento',
    title: 'Paradoxo de Simpson',
    iconColor: '#6366f1',
    description: 'O remédio A vence em tudo, mas parece perder no total.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <rect x="3" y="12" width="4" height="9"/>
      <rect x="10" y="8" width="4" height="13"/>
      <rect x="17" y="4" width="4" height="17"/>
      <path d="M3 8l18-5"/>
    </svg>`,
    create: () => new SimpsonsParadoxGame()
  },
  {
    id: 'regressao-media',
    category: 'julgamento',
    title: 'Regressão à Média',
    iconColor: '#f59e0b',
    description: 'Por que achamos que broncas melhoram e elogios atrapalham?',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <path d="M4 18 L8 10 L12 14 L16 6 L20 12"/>
      <path d="M4 18 L20 18" stroke-dasharray="2 2"/>
    </svg>`,
    create: () => new RegressionToMeanGame()
  },
  {
    id: 'teste-medico',
    category: 'julgamento',
    title: 'Teste Médico (Bayes)',
    iconColor: '#22c55e',
    description: 'Com teste 99% preciso, dar positivo dá só 9% de doença real.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <path d="M12 2a5 5 0 0 1 5 5c0 2.1-1.3 4-3 5l1 10H9l1-10a5 5 0 0 1-3-5 5 5 0 0 1 5-5Z"/>
      <path d="M9 10h6"/>
    </svg>`,
    create: () => new MedicalTestGame()
  },
  {
    id: 'tanques-alemaes',
    category: 'julgamento',
    title: 'Tanques Alemães',
    iconColor: '#a3b155',
    description: 'Capture números de série e estime a frota total inimiga.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <rect x="2" y="13" width="20" height="7" rx="3"/>
      <rect x="6" y="8" width="12" height="7" rx="2"/>
      <path d="M15 10h6"/>
      <circle cx="6"  cy="20" r="2" fill="currentColor" opacity="0.5"/>
      <circle cx="18" cy="20" r="2" fill="currentColor" opacity="0.5"/>
    </svg>`,
    create: () => new GermanTankGame()
  },

  // Estratégia
  {
    id: 'dilema-prisioneiros',
    category: 'estrategia',
    title: 'Dilema dos Prisioneiros',
    iconColor: '#c084fc',
    description: 'Cooperar ou trair? Duelo contra Olho por Olho e outras mentes.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <rect x="2" y="3" width="9" height="18" rx="2"/>
      <rect x="13" y="3" width="9" height="18" rx="2"/>
      <path d="M6 8v2M6 14v2M18 8v2M18 14v2"/>
    </svg>`,
    create: () => new PrisonersDilemmaGame()
  },
  {
    id: 'secretaria',
    category: 'estrategia',
    title: 'Problema da Secretária',
    iconColor: '#fb923c',
    description: 'A regra dos 37% (1/e) para escolher o melhor candidato.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <rect x="4" y="3" width="16" height="20" rx="2"/>
      <path d="M8 8h8M8 12h8M8 16h4"/>
      <circle cx="17" cy="17" r="3" fill="var(--bg-surface)" stroke="currentColor"/>
      <path d="M15.5 17l1 1 2-2"/>
    </svg>`,
    create: () => new SecretaryProblemGame()
  },
  {
    id: 'ruina-jogador',
    category: 'estrategia',
    title: 'Ruína do Jogador',
    iconColor: '#38bdf8',
    description: 'Dois jogadores apostam moedas até que um deles fique sem nada.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <circle cx="8" cy="8" r="4"/>
      <circle cx="16" cy="8" r="4"/>
      <path d="M4 20h16"/>
      <path d="M8 12v4M16 12v4"/>
      <path d="M6 20v-2M10 20v-2M14 20v-2M18 20v-2"/>
    </svg>`,
    create: () => new GamblersRuinGame()
  },

  // Caos
  {
    id: 'galton',
    category: 'caos',
    title: 'Tabuleiro de Galton',
    iconColor: '#a855f7',
    description: 'O caos de colisões individuais formando a curva de Gauss.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <path d="M12 2v4"/>
      <circle cx="8"  cy="10" r="1.5" fill="currentColor" opacity="0.6"/>
      <circle cx="16" cy="10" r="1.5" fill="currentColor" opacity="0.6"/>
      <circle cx="6"  cy="16" r="1.5" fill="currentColor" opacity="0.6"/>
      <circle cx="12" cy="16" r="1.5" fill="currentColor" opacity="0.6"/>
      <circle cx="18" cy="16" r="1.5" fill="currentColor" opacity="0.6"/>
      <rect x="3"  y="20" width="3" height="2"/>
      <rect x="7"  y="19" width="3" height="3"/>
      <rect x="11" y="18" width="3" height="4"/>
      <rect x="15" y="19" width="3" height="3"/>
      <rect x="19" y="20" width="3" height="2"/>
    </svg>`,
    create: () => new GaltonBoardGame()
  },
  {
    id: 'urna-polya',
    category: 'caos',
    title: 'Urna de Pólya',
    iconColor: '#c084fc',
    description: 'Processo auto-reforçado onde o início congela o destino.',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <path d="M6 4h12v2H6z"/>
      <path d="M5 6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2"/>
      <circle cx="9"  cy="12" r="2" fill="#38bdf8" stroke="#38bdf8"/>
      <circle cx="15" cy="12" r="2" fill="#f43f5e" stroke="#f43f5e"/>
    </svg>`,
    create: () => new PolyaUrnGame()
  },
  {
    id: 'colecionador-cupons',
    category: 'caos',
    title: 'Colecionador de Cupons',
    iconColor: '#f43f5e',
    description: 'Quantos pacotes você precisa comprar para completar a coleção?',
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <rect x="2"  y="4" width="6" height="8" rx="1"/>
      <rect x="9"  y="4" width="6" height="8" rx="1"/>
      <rect x="16" y="4" width="6" height="8" rx="1"/>
      <rect x="2"  y="14" width="6" height="6" rx="1"/>
      <rect x="9"  y="14" width="6" height="6" rx="1"/>
      <circle cx="19" cy="17" r="3" stroke="#10b981" fill="rgba(16,185,129,0.15)"/>
      <path d="M17.5 17l1 1 2-2" stroke="#10b981"/>
    </svg>`,
    create: () => new CouponCollectorGame()
  }
];
