/* Jogo: Paradoxo de Simpson */
import { BaseGame } from '../../core/base-game.js';
import { formatPercent } from '../../core/math-utils.js';

export class SimpsonsParadoxGame extends BaseGame {
  constructor() {
    super({
      id: 'paradoxo-simpson',
      title: 'Paradoxo de Simpson',
      category: 'julgamento',
      subtitle: 'O remédio A vence nos casos leves e nos graves, mas perde quando agrupamos os dados.'
    });

    this.data = {
      treatmentA: {
        small: { cured: 81, total: 87 },
        large: { cured: 192, total: 263 }
      },
      treatmentB: {
        small: { cured: 234, total: 270 },
        large: { cured: 55, total: 80 }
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
    const rateA_small = treatmentA.small.cured / treatmentA.small.total;
    const rateA_large = treatmentA.large.cured / treatmentA.large.total;
    const rateA_total = (treatmentA.small.cured + treatmentA.large.cured) / (treatmentA.small.total + treatmentA.large.total);

    const rateB_small = treatmentB.small.cured / treatmentB.small.total;
    const rateB_large = treatmentB.large.cured / treatmentB.large.total;
    const rateB_total = (treatmentB.small.cured + treatmentB.large.cured) / (treatmentB.small.total + treatmentB.large.total);

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Casos Leves</span>
          <span class="metric-value tabular-nums" style="color: #10b981;">A: ${formatPercent(rateA_small)} > B: ${formatPercent(rateB_small)}</span>
          <span class="metric-subtext">Tratamento A é superior</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Casos Graves</span>
          <span class="metric-value tabular-nums" style="color: #10b981;">A: ${formatPercent(rateA_large)} > B: ${formatPercent(rateB_large)}</span>
          <span class="metric-subtext">Tratamento A é superior</span>
        </div>
        <div class="metric-card" style="border-color: rgba(244, 63, 94, 0.4);">
          <span class="metric-label">Total Agrupado (Ilusão)</span>
          <span class="metric-value tabular-nums" style="color: #f43f5e;">B: ${formatPercent(rateB_total)} > A: ${formatPercent(rateA_total)}</span>
          <span class="metric-subtext">A conclusão se inverteu 100%!</span>
        </div>
      </div>

      <div style="background: var(--bg-surface); padding: 24px; border-radius: var(--radius-lg); border: 1px solid var(--border-card); overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border-card); color: var(--text-muted);">
              <th style="padding: 12px;">Cenário Clínico</th>
              <th style="padding: 12px;">Tratamento A (Cirurgia Aberta)</th>
              <th style="padding: 12px;">Tratamento B (Percutânea)</th>
              <th style="padding: 12px;">Vencedor Real</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid var(--border-subtle);">
              <td style="padding: 12px; font-weight: 700;">Casos Leves</td>
              <td style="padding: 12px;">81 / 87 (<strong>${formatPercent(rateA_small)}</strong>)</td>
              <td style="padding: 12px;">234 / 270 (<strong>${formatPercent(rateB_small)}</strong>)</td>
              <td style="padding: 12px; color: #10b981; font-weight: 700;">✓ Tratamento A</td>
            </tr>
            <tr style="border-bottom: 1px solid var(--border-subtle);">
              <td style="padding: 12px; font-weight: 700;">Casos Graves</td>
              <td style="padding: 12px;">192 / 263 (<strong>${formatPercent(rateA_large)}</strong>)</td>
              <td style="padding: 12px;">55 / 80 (<strong>${formatPercent(rateB_large)}</strong>)</td>
              <td style="padding: 12px; color: #10b981; font-weight: 700;">✓ Tratamento A</td>
            </tr>
            <tr style="background: rgba(244, 63, 94, 0.08);">
              <td style="padding: 12px; font-weight: 800; color: #f43f5e;">Total Geral</td>
              <td style="padding: 12px; font-weight: 700;">273 / 350 (<strong>${formatPercent(rateA_total)}</strong>)</td>
              <td style="padding: 12px; font-weight: 700;">289 / 350 (<strong>${formatPercent(rateB_total)}</strong>)</td>
              <td style="padding: 12px; color: #f43f5e; font-weight: 800;">✗ Ilusão: Tratamento B</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  getTheoremContent() {
    return `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <p><strong>Variáveis de Confusão Ocultas (Confounding Variables):</strong></p>
        <p>O Paradoxo de Simpson ocorre quando uma tendência aparente em subgrupos se inverte totalmente ao somarmos os dados sem ponderação.</p>
        <p>No caso clínico real de Charig et al., os médicos reservavam o Tratamento A principalmente para os casos graves (263 casos), que naturalmente têm uma taxa de recuperação menor. O Tratamento B era aplicado quase que exclusivamente em casos fáceis e leves (270 casos). Agrupar os dados sem estratificar pela gravidade distorce completamente a conclusão!</p>
      </div>
    `;
  }
}
