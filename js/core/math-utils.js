/* Utilitários Matemáticos e de Simulação */

/**
 * Retorna um número inteiro aleatório entre min e max (inclusive)
 */
export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Retorna um booleano aleatório com probabilidade p de ser true
 */
export function randomChance(p = 0.5) {
  return Math.random() < p;
}

/**
 * Embaralha um array in-place usando Fisher-Yates
 */
export function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Executa simulações de Monte Carlo em lotes assíncronos para não travar a interface
 * @param {Function} stepFn Função que executa uma iteração e retorna o resultado
 * @param {number} totalIterations Quantidade de iterações desejadas
 * @param {Function} onProgress Callback chamado periodicamente com (completadas, total)
 * @param {number} chunkSize Quantidade de iterações por frame de animação
 */
export async function runMonteCarlo(stepFn, totalIterations, onProgress, chunkSize = 1000) {
  let completed = 0;

  return new Promise((resolve) => {
    function processChunk() {
      const end = Math.min(completed + chunkSize, totalIterations);
      for (; completed < end; completed++) {
        stepFn(completed);
      }

      if (onProgress) {
        onProgress(completed, totalIterations);
      }

      if (completed < totalIterations) {
        requestAnimationFrame(processChunk);
      } else {
        resolve();
      }
    }

    requestAnimationFrame(processChunk);
  });
}

/**
 * Formata percentual com precisão fixa
 */
export function formatPercent(value, decimals = 1) {
  return (value * 100).toFixed(decimals) + '%';
}

/**
 * Formata números grandes com separadores
 */
export function formatNumber(num) {
  return new Intl.NumberFormat('pt-BR').format(num);
}
