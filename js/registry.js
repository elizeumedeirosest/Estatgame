/* Catálogo de Categorias e Jogos - EstatGame */

// Ilusões
import { MontyHallGame } from './games/ilusoes/monty-hall.js';
import { BirthdayParadoxGame } from './games/ilusoes/aniversarios.js';
import { TwoChildrenGame } from './games/ilusoes/dois-filhos.js';
import { TwoEnvelopesGame } from './games/ilusoes/dois-envelopes.js';

// Sorte
import { GamblersFallacyGame } from './games/sorte/falacia-jogador.js';
import { SaintPetersburgGame } from './games/sorte/sao-petersburgo.js';
import { IntransitiveDiceGame } from './games/sorte/dados-nao-transitivos.js';

// Julgamento
import { SurvivorshipBiasGame } from './games/julgamento/vies-sobrevivencia.js';
import { SimpsonsParadoxGame } from './games/julgamento/paradoxo-simpson.js';
import { RegressionToMeanGame } from './games/julgamento/regressao-media.js';
import { MedicalTestGame } from './games/julgamento/teste-medico.js';

// Estratégia
import { PrisonersDilemmaGame } from './games/estrategia/dilema-prisioneiros.js';
import { SecretaryProblemGame } from './games/estrategia/secretaria.js';

// Caos
import { GaltonBoardGame } from './games/caos/galton.js';
import { PolyaUrnGame } from './games/caos/urna-polya.js';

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
    icon: '🚪',
    description: 'A clássica escolha entre 3 portas. Vale a pena trocar?',
    create: () => new MontyHallGame()
  },
  {
    id: 'aniversarios',
    category: 'ilusoes',
    title: 'Paradoxo dos Aniversários',
    icon: '🎂',
    description: 'Apenas 23 pessoas bastam para 50% de mesma data.',
    create: () => new BirthdayParadoxGame()
  },
  {
    id: 'dois-filhos',
    category: 'ilusoes',
    title: 'Dois Filhos',
    icon: '👦',
    description: 'Pelo menos um é menino: por que a chance de 2 meninos é só 1/3?',
    create: () => new TwoChildrenGame()
  },
  {
    id: 'dois-envelopes',
    category: 'ilusoes',
    title: 'Dois Envelopes',
    icon: '✉️',
    description: 'Um envelope contém o dobro do outro. Trocar sempre é ilusão?',
    create: () => new TwoEnvelopesGame()
  },

  // Sorte
  {
    id: 'falacia-jogador',
    category: 'sorte',
    title: 'Falácia do Jogador',
    icon: '🪙',
    description: 'Após 5 caras seguidas, a moeda precisa dar coroa?',
    create: () => new GamblersFallacyGame()
  },
  {
    id: 'sao-petersburgo',
    category: 'sorte',
    title: 'São Petersburgo',
    icon: '🎰',
    description: 'Prêmio com retorno esperado infinito e utilidade humana real.',
    create: () => new SaintPetersburgGame()
  },
  {
    id: 'dados-nao-transitivos',
    category: 'sorte',
    title: 'Dados de Efron',
    icon: '🎲',
    description: 'Ciclo pedra-papel-tesoura: quem joga primeiro sempre perde.',
    create: () => new IntransitiveDiceGame()
  },

  // Julgamento
  {
    id: 'vies-sobrevivencia',
    category: 'julgamento',
    title: 'Viés de Sobrevivência',
    icon: '✈️',
    description: 'Onde blindar os aviões da 2ª Guerra Mundial? A sacada de Wald.',
    create: () => new SurvivorshipBiasGame()
  },
  {
    id: 'paradoxo-simpson',
    category: 'julgamento',
    title: 'Paradoxo de Simpson',
    icon: '💊',
    description: 'O remédio A vence em tudo, mas parece perder no total.',
    create: () => new SimpsonsParadoxGame()
  },
  {
    id: 'regressao-media',
    category: 'julgamento',
    title: 'Regressão à Média',
    icon: '🏃',
    description: 'Por que achamos que broncas melhoram e elogios atrapalham?',
    create: () => new RegressionToMeanGame()
  },
  {
    id: 'teste-medico',
    category: 'julgamento',
    title: 'Teste Médico (Bayes)',
    icon: '🩺',
    description: 'Com teste 99% preciso, dar positivo dá só 9% de doença real.',
    create: () => new MedicalTestGame()
  },

  // Estratégia
  {
    id: 'dilema-prisioneiros',
    category: 'estrategia',
    title: 'Dilema dos Prisioneiros',
    icon: '🤝',
    description: 'Cooperar ou trair? Duelo contra Olho por Olho e outras mentes.',
    create: () => new PrisonersDilemmaGame()
  },
  {
    id: 'secretaria',
    category: 'estrategia',
    title: 'Problema da Secretária',
    icon: '📄',
    description: 'A regra dos 37% (1/e) para escolher o melhor candidato.',
    create: () => new SecretaryProblemGame()
  },

  // Caos
  {
    id: 'galton',
    category: 'caos',
    title: 'Tabuleiro de Galton',
    icon: '⚪',
    description: 'O caos de colisões individuais formando a curva de Gauss.',
    create: () => new GaltonBoardGame()
  },
  {
    id: 'urna-polya',
    category: 'caos',
    title: 'Urna de Pólya',
    icon: '🔮',
    description: 'Processo auto-reforçado onde o início congela o destino.',
    create: () => new PolyaUrnGame()
  }
];
