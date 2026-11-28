/* Catálogo de Categorias e Jogos com Ícones Exclusivos */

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
    description: 'Quando a intuição matemática parece óbvia, mas está 100% errada.',
    iconSvg: `
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    `
  },
  sorte: {
    id: 'sorte',
    name: 'Sorte',
    color: '#10b981',
    description: 'A natureza da aleatoriedade, dependência e a falácia de que o destino compensa.',
    iconSvg: `
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="9"/>
        <path d="M12 7v5l3 3"/>
      </svg>
    `
  },
  julgamento: {
    id: 'julgamento',
    name: 'Julgamento',
    color: '#3b82f6',
    description: 'Armadilhas de dados na vida real: aviões, testes médicos e médias distorcidas.',
    iconSvg: `
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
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
    color: '#f97316',
    description: 'Teoria dos jogos, cooperação vs traição e o momento ótimo de tomar decisões.',
    iconSvg: `
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 2a3 3 0 0 0-3 3c0 .87.37 1.66.97 2.2L8 16h8l-1.97-8.8A3 3 0 0 0 15 5a3 3 0 0 0-3-3Z"/>
        <path d="M6 20h12v2H6z"/>
      </svg>
    `
  },
  caos: {
    id: 'caos',
    name: 'Caos',
    color: '#a855f7',
    description: 'Pequenas decisões aleatórias gerando ordem rigorosa ou caminhos congelados.',
    iconSvg: `
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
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
    title: 'Problema de Monty Hall',
    badge: '3 Portas',
    description: 'A clássica escolha de TV. O apresentador abre uma cabra: vale a pena trocar?',
    create: () => new MontyHallGame()
  },
  {
    id: 'aniversarios',
    category: 'ilusoes',
    title: 'Paradoxo dos Aniversários',
    badge: 'Combinatória',
    description: 'Quantas pessoas em uma sala são necessárias para mais de 50% de mesma data?',
    create: () => new BirthdayParadoxGame()
  },
  {
    id: 'dois-filhos',
    category: 'ilusoes',
    title: 'Problema dos Dois Filhos',
    badge: 'Condicional',
    description: 'Sabendo que ao menos um é menino, qual a chance de ambos serem meninos?',
    create: () => new TwoChildrenGame()
  },
  {
    id: 'dois-envelopes',
    category: 'ilusoes',
    title: 'Dois Envelopes',
    badge: 'Valor Esperado',
    description: 'Um envelope tem o dobro do outro. Vale a pena trocar sempre?',
    create: () => new TwoEnvelopesGame()
  },

  // Sorte
  {
    id: 'falacia-jogador',
    category: 'sorte',
    title: 'Falácia do Jogador',
    badge: 'Independência',
    description: 'Após 5 caras seguidas, será que a moeda "precisa" dar coroa agora?',
    create: () => new GamblersFallacyGame()
  },
  {
    id: 'sao-petersburgo',
    category: 'sorte',
    title: 'Paradoxo de São Petersburgo',
    badge: 'Utilidade',
    description: 'Um jogo com valor esperado matematicamente infinito, mas pouco atraente.',
    create: () => new SaintPetersburgGame()
  },
  {
    id: 'dados-nao-transitivos',
    category: 'sorte',
    title: 'Dados de Efron',
    badge: 'Intransitivo',
    description: 'Dados como Pedra, Papel e Tesoura: quem escolhe primeiro sempre perde!',
    create: () => new IntransitiveDiceGame()
  },

  // Julgamento
  {
    id: 'vies-sobrevivencia',
    category: 'julgamento',
    title: 'Viés de Sobrevivência',
    badge: 'Abraham Wald',
    description: 'Onde blindar os aviões da 2ª Guerra? A decisão que salvou milhares de vidas.',
    create: () => new SurvivorshipBiasGame()
  },
  {
    id: 'paradoxo-simpson',
    category: 'julgamento',
    title: 'Paradoxo de Simpson',
    badge: 'Variáveis Ocultas',
    description: 'O remédio A é melhor para casos leves e graves, mas parece pior no total.',
    create: () => new SimpsonsParadoxGame()
  },
  {
    id: 'regressao-media',
    category: 'julgamento',
    title: 'Regressão à Média',
    badge: 'Treinador',
    description: 'Por que achamos que broncas melhoram e elogios estragam o desempenho?',
    create: () => new RegressionToMeanGame()
  },
  {
    id: 'teste-medico',
    category: 'julgamento',
    title: 'Teste Médico (Bayes)',
    badge: 'Falso Positivo',
    description: 'Teste 99% preciso em doença de 0.1%: testar positivo dá apenas 9% de chance real.',
    create: () => new MedicalTestGame()
  },

  // Estratégia
  {
    id: 'dilema-prisioneiros',
    category: 'estrategia',
    title: 'Dilema dos Prisioneiros',
    badge: 'Teoria dos Jogos',
    description: 'Cooperar ou trair? Jogue rodadas consecutivas contra diferentes mentes.',
    create: () => new PrisonersDilemmaGame()
  },
  {
    id: 'secretaria',
    category: 'estrategia',
    title: 'Problema da Secretária',
    badge: 'Parada Ótima',
    description: 'A regra matemática dos 37% para escolher o melhor sem poder voltar atrás.',
    create: () => new SecretaryProblemGame()
  },

  // Caos
  {
    id: 'galton',
    category: 'caos',
    title: 'Tabuleiro de Galton',
    badge: 'Curva Normal',
    description: 'Centenas de bolinhas caindo entre pinos e convergindo para a curva em sino.',
    create: () => new GaltonBoardGame()
  },
  {
    id: 'urna-polya',
    category: 'caos',
    title: 'Urna de Pólya',
    badge: 'Path Dependence',
    description: 'Reforço probabilístico onde pequenos acasos iniciais moldam o futuro.',
    create: () => new PolyaUrnGame()
  }
];
