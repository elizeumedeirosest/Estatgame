/* Jogo: Paradoxo de Simpson - Visual com gráficos animados em SVG */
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

    this.view = 'split'; // 'split' | 'combined'
  }

  mount(container) {
    super.mount(container);
    this.updateUI();
  }

  render() {
    this.container.innerHTML = `<div id="simpsonRoot"></div>`;
    this.updateUI();
  }

  _bar(ratio, color, label, sublabel) {
    const pct = Math.round(ratio * 100);
    return `
      <div style="display:flex;flex-direction:column;gap:6px;">
        <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;color:var(--text-white);">
          <span>${label}</span>
          <span style="color:${color};">${pct}%</span>
        </div>
        <div style="height:28px;background:rgba(255,255,255,0.06);border-radius:6px;overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${color};border-radius:6px;transition:width 0.6s cubic-bezier(.4,0,.2,1);display:flex;align-items:center;padding-left:8px;">
            <span style="font-size:11px;font-weight:800;color:#fff;white-space:nowrap;">${sublabel}</span>
          </div>
        </div>
      </div>
    `;
  }

  updateUI() {
    const root = document.getElementById('simpsonRoot');
    if (!root) return;

    const { treatmentA, treatmentB } = this.data;
    const rateA_small  = treatmentA.small.cured / treatmentA.small.total;
    const rateA_large  = treatmentA.large.cured / treatmentA.large.total;
    const rateA_total  = (treatmentA.small.cured + treatmentA.large.cured) /
                         (treatmentA.small.total + treatmentA.large.total);

    const rateB_small  = treatmentB.small.cured / treatmentB.small.total;
    const rateB_large  = treatmentB.large.cured / treatmentB.large.total;
    const rateB_total  = (treatmentB.small.cured + treatmentB.large.cured) /
                         (treatmentB.small.total + treatmentB.large.total);

    const isSplit = this.view === 'split';

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Casos Leves</span>
          <span class="metric-value tabular-nums" style="color:#10b981;">A: ${formatPercent(rateA_small)} &gt; B: ${formatPercent(rateB_small)}</span>
          <span class="metric-subtext">Tratamento A é superior</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Casos Graves</span>
          <span class="metric-value tabular-nums" style="color:#10b981;">A: ${formatPercent(rateA_large)} &gt; B: ${formatPercent(rateB_large)}</span>
          <span class="metric-subtext">Tratamento A é superior</span>
        </div>
        <div class="metric-card" style="border-color:rgba(244,63,94,0.4);">
          <span class="metric-label">Total Agrupado (Ilusão)</span>
          <span class="metric-value tabular-nums" style="color:#f43f5e;">B: ${formatPercent(rateB_total)} &gt; A: ${formatPercent(rateA_total)}</span>
          <span class="metric-subtext">A conclusão se inverteu!</span>
        </div>
      </div>

      <div style="background:var(--bg-surface);padding:28px 24px;border-radius:var(--radius-lg);border:1px solid var(--border-card);display:flex;flex-direction:column;gap:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <span style="font-size:15px;font-weight:800;color:var(--text-white);">Taxas de Cura por Tratamento</span>
          <div style="display:flex;gap:8px;">
            <button id="btnSplit" class="btn ${isSplit ? 'btn-primary' : 'btn-outline'}" style="padding:6px 14px;font-size:13px;">Separado</button>
            <button id="btnCombined" class="btn ${!isSplit ? 'btn-primary' : 'btn-outline'}" style="padding:6px 14px;font-size:13px;">Agrupado</button>
          </div>
        </div>

        ${isSplit ? `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;">
            <div style="display:flex;flex-direction:column;gap:14px;">
              <span style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);">Casos Leves</span>
              ${this._bar(rateA_small, '#38bdf8', 'Tratamento A', `${treatmentA.small.cured}/${treatmentA.small.total}`)}
              ${this._bar(rateB_small, '#fb923c', 'Tratamento B', `${treatmentB.small.cured}/${treatmentB.small.total}`)}
            </div>
            <div style="display:flex;flex-direction:column;gap:14px;">
              <span style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);">Casos Graves</span>
              ${this._bar(rateA_large, '#38bdf8', 'Tratamento A', `${treatmentA.large.cured}/${treatmentA.large.total}`)}
              ${this._bar(rateB_large, '#fb923c', 'Tratamento B', `${treatmentB.large.cured}/${treatmentB.large.total}`)}
            </div>
          </div>
          <div style="text-align:center;padding:10px;border-radius:8px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.25);font-size:14px;font-weight:700;color:#34d399;">
            Olhando separado: Tratamento A vence nos dois subgrupos!
          </div>
        ` : `
          <div style="display:flex;flex-direction:column;gap:14px;">
            <span style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);">Total Agrupado (todos os casos)</span>
            ${this._bar(rateA_total, '#38bdf8', 'Tratamento A', `${treatmentA.small.cured + treatmentA.large.cured}/${treatmentA.small.total + treatmentA.large.total}`)}
            ${this._bar(rateB_total, '#fb923c', 'Tratamento B', `${treatmentB.small.cured + treatmentB.large.cured}/${treatmentB.small.total + treatmentB.large.total}`)}
          </div>
          <div style="text-align:center;padding:10px;border-radius:8px;background:rgba(244,63,94,0.08);border:1px solid rgba(244,63,94,0.25);font-size:14px;font-weight:700;color:#f87171;">
            Agrupando tudo: Tratamento B parece vencer. A ilusão se revelou!
          </div>
        `}
      </div>
    `;

    root.querySelector('#btnSplit')?.addEventListener('click',    () => { this.view = 'split';    this.updateUI(); });
    root.querySelector('#btnCombined')?.addEventListener('click', () => { this.view = 'combined'; this.updateUI(); });
  }

  getTheoremContent() {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <p><strong>Variáveis de Confusão Ocultas (Confounding Variables):</strong></p>
        <p>O Paradoxo de Simpson ocorre quando uma tendência aparente em subgrupos se inverte totalmente ao somarmos os dados sem ponderação.</p>
        <p>No caso clínico real de Charig et al., os médicos reservavam o Tratamento A principalmente para os casos graves (263 casos), que naturalmente têm uma taxa de recuperação menor. O Tratamento B era aplicado quase que exclusivamente em casos fáceis e leves (270 casos). Agrupar os dados sem estratificar pela gravidade distorce completamente a conclusão!</p>
      </div>
    `;
  }
}
