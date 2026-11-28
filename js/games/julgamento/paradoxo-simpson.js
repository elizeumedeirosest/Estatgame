/* Jogo: Paradoxo de Simpson */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent } from '../../core/math-utils.js';

export class SimpsonsParadoxGame extends BaseGame {
  constructor() {
    super({
      id: 'paradoxo-simpson',
      title: 'Paradoxo de Simpson',
      category: 'julgamento',
      subtitle: 'Como um tratamento pode ser melhor para casos leves e melhor para casos graves, mas parecer pior quando juntamos os dados?'
    });

    // Caso clássico de cálculo renal (Charig et al.)
    // Tratamento A: Cirurgia Aberta
    // Tratamento B: Cirurgia Percutânea (Menos invasiva)
    this.data = {
      treatmentA: {
        smallStones: { cured: 81, total: 87 },   // 93.1%
        largeStones: { cured: 192, total: 263 }  // 73.0%
      },
      treatmentB: {
        smallStones: { cured: 234, total: 270 }, // 86.7%
        largeStones: { cured: 55, total: 80 }    // 68.8%
      }
    };
  }

  mount(container) {
    super.mount(container);
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="simpsonRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('simpsonRoot');
    if (!root) return;

    const { treatmentA, treatmentB } = this.data;

    // A por subgrupos
    const rateA_small = treatmentA.smallStones.cured / treatmentA.smallStones.total;
    const rateA_large = treatmentA.largeStones.cured / treatmentA.largeStones.total;
    const totalA_cured = treatmentA.smallStones.cured + treatmentA.largeStones.cured;
    const totalA_cases = treatmentA.smallStones.total + treatmentA.largeStones.total;
    const rateA_total = totalA_cured / totalA_cases;

    // B por subgrupos
    const rateB_small = treatmentB.smallStones.cured / treatmentB.smallStones.total;
    const rateB_large = treatmentB.largeStones.cured / treatmentB.largeStones.total;
    const totalB_cured = treatmentB.smallStones.cured + treatmentB.largeStones.cured;
    const totalB_cases = treatmentB.smallStones.total + treatmentB.largeStones.total;
    const rateB_total = totalB_cured / totalB_cases;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Casos Leves (Pedras Pequenas)</span>
          <span class="metric-value tabular-nums" style="color: #3b82f6;">A: ${formatPercent(rateA_small)} > B: ${formatPercent(rateB_small)}</span>
          <span class="metric-subtext">Tratamento A vence por 6.4%</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Casos Graves (Pedras Grandes)</span>
          <span class="metric-value tabular-nums" style="color: #3b82f6;">A: ${formatPercent(rateA_large)} > B: ${formatPercent(rateB_large)}</span>
          <span class="metric-subtext">Tratamento A vence por 4.2%</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Total Combinado (Ilusão Agregada)</span>
          <span class="metric-value tabular-nums" style="color: #ef4444;">B: ${formatPercent(rateB_total)} > A: ${formatPercent(rateA_total)}</span>
          <span class="metric-subtext">A conclusão se inverteu totalmente!</span>
        </div>
      </div>

      <!-- Tabela Comparativa Detalhada -->
      <div style="background: var(--bg-surface-elevated); padding: 20px; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); overflow-x: auto;">
        <span style="font-size: 14px; font-weight: 600; display: block; margin-bottom: 12px;">Tabela Real do Estudo Clínico (Charig et al.):</span>
        <table class="matrix-table" style="max-width: 100%; font-size: 13px;">
          <thead>
            <tr style="background: var(--bg-subtle);">
              <th>Cenário do Paciente</th>
              <th>Tratamento A (Cirurgia Aberta)</th>
              <th>Tratamento B (Percutânea)</th>
              <th>Vencedor Real</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Casos Leves</strong></td>
              <td>81 / 87 (<strong>${formatPercent(rateA_small)}</strong>)</td>
              <td>234 / 270 (<strong>${formatPercent(rateB_small)}</strong>)</td>
              <td style="color: #3b82f6; font-weight: 600;">✓ Tratamento A</td>
            </tr>
            <tr>
              <td><strong>Casos Graves</strong></td>
              <td>192 / 263 (<strong>${formatPercent(rateA_large)}</strong>)</td>
              <td>55 / 80 (<strong>${formatPercent(rateB_large)}</strong>)</td>
              <td style="color: #3b82f6; font-weight: 600;">✓ Tratamento A</td>
            </tr>
            <tr style="background: rgba(239, 68, 68, 0.08); border-top: 2px solid var(--border-default);">
              <td><strong>Visão Agregada</strong></td>
              <td>273 / 350 (<strong>${formatPercent(rateA_total)}</strong>)</td>
              <td>289 / 350 (<strong>${formatPercent(rateB_total)}</strong>)</td>
              <td style="color: #ef4444; font-weight: 600;">✗ Ilusão: Tratamento B</td>
            </tr>
          </tbody>
        </table>
      </div>

      ${this.renderInsights(
        'Olhando apenas a tabela final de dados agrupados, qualquer gestor hospitalar ou médico desavisado escolheria o Tratamento B (82.6% contra 78.0%), acreditando que ele salva mais pacientes no geral.',
        'O Tratamento A é superior em <strong>ambos os casos</strong>! A distorção acontece pela variável de confusão (severidade): médicos reservavam a cirurgia aberta (A) preferencialmente para os casos graves (263 casos), que naturalmente têm taxa de sucesso menor, enquanto o Tratamento B foi aplicado quase todo em casos fáceis e leves (270 casos). Agrupar sem controlar pesos distorce a verdade!'
      )}
    `;
  }
}
