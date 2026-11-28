/* Catálogo Geral de Jogos e Paradoxos */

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
  ilusoes: { id: 'ilusoes', name: 'Ilusões', color: '#f59e0b' },
  sorte: { id: 'sorte', name: 'Sorte', color: '#10b981' },
  julgamento: { id: 'julgamento', name: 'Julgamento', color: '#3b82f6' },
  estrategia: { id: 'estrategia', name: 'Estratégia', color: '#f97316' },
  caos: { id: 'caos', name: 'Caos', color: '#a855f7' }
};

export const GAMES = [
  // Categoria: Ilusões
  {
    id: 'monty-hall',
    category: 'ilusoes',
    title: 'Problema de Monty Hall',
    badge: 'Contraintuitivo',
    description: 'A clássica escolha entre 3 portas com cabras e um carro. Vale a pena mudar de escolha?',
    create: () => new MontyHallGame()
  },
  {
    id: 'aniversarios',
    category: 'ilusoes',
    title: 'Paradoxo dos Aniversários',
    badge: 'Combinatória',
    description: 'Por que apenas 23 pessoas em uma sala bastam para mais de 50% de chance de mesma data?',
    create: () => new BirthdayParadoxGame()
  },
  {
    id: 'dois-filhos',
    category: 'ilusoes',
    title: 'Problema dos Dois Filhos',
    badge: 'Espaço Amostral',
    description: 'Sabendo que ao menos um é menino, por que a chance de ambos serem meninos é só 1/3?',
    create: () => new TwoChildrenGame()
  },
  {
    id: 'dois-envelopes',
    category: 'ilusoes',
    title: 'Dois Envelopes',
    badge: 'Valor Esperado',
    description: 'Um envelope contém o dobro do outro. Por que trocar infinitamente é uma falácia?',
    create: () => new TwoEnvelopesGame()
  },

  // Categoria: Sorte
  {
    id: 'falacia-jogador',
    category: 'sorte',
    title: 'Falácia do Jogador',
    badge: 'Independência',
    description: 'Após 5 caras consecutivas, será que a moeda precisa "compensar" com uma coroa?',
    create: () => new GamblersFallacyGame()
  },
  {
    id: 'sao-petersburgo',
    category: 'sorte',
    title: 'Paradoxo de São Petersburgo',
    badge: 'Utilidade Marginal',
    description: 'Um jogo com expectativa de ganho teoricamente infinita, mas pelo qual ninguém pagaria caro.',
    create: () => new SaintPetersburgGame()
  },
  {
    id: 'dados-nao-transitivos',
    category: 'sorte',
    title: 'Dados Não-Transitivos',
    badge: 'Pedra-Papel-Tesoura',
    description: 'Quatro dados onde não há melhor absoluto: quem escolhe primeiro sempre perde para o segundo.',
    create: () => new IntransitiveDiceGame()
  },

  // Categoria: Julgamento
  {
    id: 'vies-sobrevivencia',
    category: 'julgamento',
    title: 'Viés de Sobrevivência',
    badge: 'Seleção Amostral',
    description: 'Onde blindar os aviões na 2ª Guerra Mundial? A decisão brilhante de Abraham Wald.',
    create: () => new SurvivorshipBiasGame()
  },
  {
    id: 'paradoxo-simpson',
    category: 'julgamento',
    title: 'Paradoxo de Simpson',
    badge: 'Variáveis Ocultas',
    description: 'Um tratamento parece melhor em todos os grupos individuais, mas pior quando agrupados.',
    create: () => new SimpsonsParadoxGame()
  },
  {
    id: 'regressao-media',
    category: 'julgamento',
    title: 'Regressão à Média',
    badge: 'Ruído & Mérito',
    description: 'O simulador de treinador: por que achamos que broncas melhoram e elogios pioram o atleta.',
    create: () => new RegressionToMeanGame()
  },
  {
    id: 'teste-medico',
    category: 'julgamento',
    title: 'Teste Médico (Falso Positivo)',
    badge: 'Teorema de Bayes',
    description: 'Com teste 99% preciso em doença de 0.1%, testar positivo resulta em apenas 9% de chance real.',
    create: () => new MedicalTestGame()
  },

  // Categoria: Estratégia
  {
    id: 'dilema-prisioneiros',
    category: 'estrategia',
    title: 'Dilema dos Prisioneiros',
    badge: 'Teoria dos Jogos',
    description: 'Equilíbrio de Nash vs Cooperação: teste estratégias contra a máquina.',
    create: () => new PrisonersDilemmaGame()
  },
  {
    id: 'secretaria',
    category: 'estrategia',
    title: 'Problema da Secretária',
    badge: 'Parada Ótima',
    description: 'A regra matemática dos 37% para escolher o melhor candidato sem poder voltar atrás.',
    create: () => new SecretaryProblemGame()
  },

  // Categoria: Caos
  {
    id: 'galton',
    category: 'caos',
    title: 'Tabuleiro de Galton',
    badge: 'Física & Gauss',
    description: 'Simulação interativa em tempo real da colisão de bolinhas convergindo para a Curva Normal.',
    create: () => new GaltonBoardGame()
  },
  {
    id: 'urna-polya',
    category: 'caos',
    title: 'Urna de Pólya',
    badge: 'Path Dependence',
    description: 'Processo com reforço probabilístico onde decisões iniciais congelam o futuro.',
    create: () => new PolyaUrnGame()
  }
];
