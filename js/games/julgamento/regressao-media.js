/* Jogo: Regressão à Média - Visual aprimorado com barra de habilidade e histórico gráfico */
import { BaseGame } from '../../core/base-game.js';
import { randomInt, formatNumber } from '../../core/math-utils.js';

export class RegressionToMeanGame extends BaseGame {
  constructor() {
    super({
      id: 'regressao-media',
      title: 'Regressão à Média',
      category: 'julgamento',
      subtitle: 'Simulador de Treinador: Quando o atleta vai mal e toma bronca, na próxima melhora. A bronca funcionou?'
    });

    this.broncaStats  = { total: 0, improved: 0 };
    this.elogioStats  = { total: 0, dropped: 0 };
    this.currentScore = 70;
    this.history      = [];
    this.BASE         = 70;
  }

  mount(container) {
    super.mount(container);
    this.newMatch();
  }

  newMatch() {
    const noise = randomInt(-30, 30);
    this.currentScore = Math.max(0, Math.min(100, this.BASE + noise));
    this.updateUI();
  }

  react(action) {
    const prev     = this.currentScore;
    const nextNoise = randomInt(-30, 30);
    const next     = Math.max(0, Math.min(100, this.BASE + nextNoise));

    if (action === 'bronca') {
      this.broncaStats.total++;
      if (next > prev) this.broncaStats.improved++;
    } else if (action === 'elogio') {
      this.elogioStats.total++;
      if (next < prev) this.elogioStats.dropped++;
    }

    this.history.unshift({ action, prev, next, diff: next - prev });
    if (this.history.length > 7) this.history.pop();

    this.currentScore = next;
    this.updateUI();
  }

  _sparkline(history) {
    if (history.length < 2) return '';
    const scores = history.map(h => h.next);
    scores.unshift(history[history.length - 1].prev);

    const W = 300, H = 60;
    const minS = 0, maxS = 100;
    const xs = i => Math.round((i / (scores.length - 1)) * W);
    const ys = v => Math.round(H - ((v - minS) / (maxS - minS)) * H);

    const path = scores.map((v, i) => `${i === 0 ? 'M' : 'L'}${xs(i)},${ys(v)}`).join(' ');
    const baseY = ys(this.BASE);

    const actionColors = { 'bronca': '#ef4444', 'elogio': '#10b981', 'neutro': '#94a3b8' };
    const dots = history.map((h, i) => {
      const x = xs(i + 1); // history is reversed
      const y = ys(h.next);
      return `<circle cx="${x}" cy="${y}" r="4" fill="${actionColors[h.action]}" stroke="#0d0c0b" stroke-width="2"/>`;
    }).reverse().join('');

    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:360px;margin:0 auto;display:block;overflow:visible;">
      <line x1="0" y1="${baseY}" x2="${W}" y2="${baseY}" stroke="rgba(255,255,255,0.15)" stroke-width="1" stroke-dasharray="4,4"/>
      <text x="2" y="${baseY - 4}" font-size="9" fill="rgba(255,255,255,0.3)" font-family="monospace">70 (média)</text>
      <path d="${path}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linejoin="round"/>
      ${dots}
    </svg>`;
  }

  _scoreMeter(score) {
    const color = score >= 85 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';
    const label = score >= 85 ? 'Excelente' : score >= 60 ? 'Bom' : 'Fraco';
    return `
      <div style="display:flex;flex-direction:column;gap:6px;width:100%;max-width:360px;margin:0 auto;">
        <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;">
          <span style="color:var(--text-muted);">Desempenho do Atleta</span>
          <span style="color:${color};">${score} / 100 (${label})</span>
        </div>
        <div style="height:14px;background:rgba(255,255,255,0.06);border-radius:7px;overflow:hidden;position:relative;">
          <div style="position:absolute;left:${this.BASE}%;top:0;bottom:0;width:2px;background:rgba(255,255,255,0.3);"></div>
          <div style="height:100%;width:${score}%;background:linear-gradient(90deg,#ef4444,${color});border-radius:7px;transition:width 0.4s ease;"></div>
        </div>
        <div style="font-size:11px;color:var(--text-muted);text-align:center;">
          Habilidade real do atleta: ${this.BASE}. Este resultado inclui ruído aleatório.
        </div>
      </div>
    `;
  }

  render() {
    this.container.innerHTML = `<div id="regRoot"></div>`;
    this.updateUI();
  }

  updateUI() {
    const root = document.getElementById('regRoot');
    if (!root) return;

    const { currentScore, broncaStats, elogioStats, history } = this;
    const bRate = broncaStats.total  ? Math.round((broncaStats.improved / broncaStats.total) * 100) : 0;
    const eRate = elogioStats.total ? Math.round((elogioStats.dropped  / elogioStats.total) * 100) : 0;

    root.innerHTML = `
      <div class="metrics-row">
        <div class="metric-card">
          <span class="metric-label">Pontuação Atual</span>
          <span class="metric-value tabular-nums" style="color:${currentScore >= 70 ? '#10b981' : '#f43f5e'};">
            ${currentScore} / 100
          </span>
          <span class="metric-subtext">Habilidade média real: ${this.BASE}</span>
        </div>
        <div class="metric-card" style="border-color:var(--border-card);">
          <span class="metric-label">Após Bronca: Melhorou</span>
          <span class="metric-value tabular-nums" style="color:var(--accent);">${bRate}%</span>
          <span class="metric-subtext">${broncaStats.improved} de ${broncaStats.total} vezes</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Após Elogio: Piorou</span>
          <span class="metric-value tabular-nums" style="color:var(--accent-gold);">${eRate}%</span>
          <span class="metric-subtext">${elogioStats.dropped} de ${elogioStats.total} vezes</span>
        </div>
      </div>

      <div style="background:var(--bg-surface);padding:28px 24px;border-radius:var(--radius-lg);border:1px solid var(--border-card);display:flex;flex-direction:column;align-items:center;gap:20px;">
        <!-- Medidor de desempenho visual -->
        ${this._scoreMeter(currentScore)}

        <!-- Sparkline histórico -->
        ${history.length >= 1 ? `
          <div style="width:100%;display:flex;flex-direction:column;gap:8px;">
            <span style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.08em;">Histórico Recente</span>
            ${this._sparkline(history)}
            <div style="display:flex;gap:12px;font-size:11px;font-weight:700;justify-content:center;">
              <span style="color:#ef4444;">● Bronca</span>
              <span style="color:#10b981;">● Elogio</span>
              <span style="color:#94a3b8;">● Silêncio</span>
            </div>
          </div>
        ` : ''}

        <!-- Pergunta -->
        <div style="text-align:center;font-size:15px;font-weight:700;">
          O atleta acabou de pontuar <strong>${currentScore}</strong>. Como você reage?
        </div>

        <div class="game-controls">
          <button class="btn btn-danger"  id="btnBronca">Dar Bronca</button>
          <button class="btn btn-outline" id="btnNeutro">Silêncio</button>
          <button class="btn btn-primary" id="btnElogio">Elogiar</button>
        </div>
      </div>
    `;

    root.querySelector('#btnBronca')?.addEventListener('click', () => this.react('bronca'));
    root.querySelector('#btnNeutro')?.addEventListener('click', () => this.react('neutro'));
    root.querySelector('#btnElogio')?.addEventListener('click', () => this.react('elogio'));
  }

  getTheoremContent() {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <p><strong>A Descoberta de Francis Galton e Daniel Kahneman:</strong></p>
        <p>Instrutores de voo e técnicos de futebol costumam acreditar que broncas funcionam e elogios atrapalham o rendimento. Essa conclusão é uma falácia estatística.</p>
        <p>Qualquer desempenho extremo (excepcionalmente brilhante ou excepcionalmente ruim) é fruto de <strong>habilidade + ruído aleatório temporário</strong>. Na rodada seguinte, a sorte temporária desaparece e o desempenho simplesmente <em>regride em direção à média histórica</em> do indivíduo por pura lei da probabilidade!</p>
      </div>
    `;
  }
}
