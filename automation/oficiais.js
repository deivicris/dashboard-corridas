// Buscador + leitor dos resultados OFICIAIS (Audace Tech / CBA)
// Fonte: https://crono.audacetech.com.br/arquivos/{ano}/{N}a-{cat}/{ARQ}.pdf
const { execSync } = require('child_process');
const fs = require('fs');
const CA = '/root/.ccr/ca-bundle.crt';
const DIR = '/home/claude/oficiais_pdf';
fs.mkdirSync(DIR, { recursive: true });

const CAT = { sl: { folder: 'sl', serie: 'SL' }, tn: { folder: 'tn', serie: 'TN' } };

function url(ano, etapa, cat, sessao, tipo) {
  const c = CAT[cat];
  return `https://crono.audacetech.com.br/arquivos/${ano}/${etapa}a-${c.folder}/${c.serie}${String(ano).slice(-2)}_${etapa}_${sessao}_${tipo}.pdf`;
}
function baixar(ano, etapa, cat, sessao, tipo) {
  const u = url(ano, etapa, cat, sessao, tipo);
  const out = `${DIR}/${cat}_${etapa}_${sessao}_${tipo}.pdf`;
  const code = execSync(`curl -s --retry 2 -o "${out}" -w "%{http_code}" --cacert ${CA} "${u}"`, { encoding: 'utf8' }).trim();
  if (code !== '200') return null;
  return out;
}
// Lê um RES (resultado/classificação) -> array {pos,no,nome,cat,laps,bestTm}
function parseRes(pdfPath) {
  const txt = execSync(`pdftotext -layout "${pdfPath}" -`, { encoding: 'utf8', maxBuffer: 1 << 26 });
  const linhas = txt.split('\n');
  const rows = [];
  for (const ln of linhas) {
    // Pos(num|NC)  No.  Nome ... Cat ... Laps ...
    const m = ln.match(/^\s*(\d+|NC|DNS|DSQ)\s+(\d+)\s+(.+?)\s{2,}([A-Z])?\s+[PRCIK]?\s*(\d+)?\s/);
    if (!m) continue;
    const pos = /^\d+$/.test(m[1]) ? parseInt(m[1]) : m[1];
    rows.push({ pos, no: parseInt(m[2]), nome: m[3].replace(/\s+/g, ' ').trim(), cat: m[4] || '', laps: m[5] ? parseInt(m[5]) : null });
  }
  const bl = txt.match(/Best lap:\s*([\d:.]+)\s*-\s*#?(\d+)\s*([^\-]+)/i);
  const info = txt.match(/(\d+ª Etapa [^\n]+)\n\s*([^\n]+?)\s{2,}([\d,]+ km)/);
  return { rows, bestLap: bl ? { tempo: bl[1], no: parseInt(bl[2]), piloto: bl[3].trim() } : null };
}
module.exports = { url, baixar, parseRes, CAT };

// --- modo teste ---
if (require.main === module) {
  const ano = 2026;
  const testes = [
    { cat: 'sl', etapa: 7, sessoes: ['P1', 'P2', 'P3'] },
    { cat: 'tn', etapa: 8, sessoes: ['PE'] },
  ];
  for (const t of testes) {
    console.log(`\n===== ${t.cat.toUpperCase()} — ${t.etapa}ª etapa =====`);
    for (const s of t.sessoes) {
      let p = baixar(ano, t.etapa, t.cat, s, 'RES');
      if (!p) p = baixar(ano, t.etapa, t.cat, s, 'RES_ALT'); // endurance costuma ser _ALT
      if (!p) { console.log(`  ${s}: não encontrado`); continue; }
      const r = parseRes(p);
      const top3 = r.rows.filter(x => typeof x.pos === 'number').slice(0, 3).map(x => `${x.pos}º #${x.no} ${x.nome}`).join('  |  ');
      console.log(`  ${s} (${r.rows.length} class.): ${top3}`);
      if (r.bestLap) console.log(`       volta rápida: ${r.bestLap.tempo} (#${r.bestLap.no} ${r.bestLap.piloto})`);
    }
  }
}
