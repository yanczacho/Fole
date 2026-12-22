/**
 * Leitura de arquivos MIDI (.mid, .midi, .kar, .rmi).
 * Não altera o conteúdo: devolve notas, controles, andamentos, compassos e tons como estão no arquivo.
 */

/** Lê os bytes de um arquivo MIDI e devolve a estrutura usada pelo resto do programa. */
export function lerMidi(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let p = acharCabecalho(b);
  if (p < 0) throw new Error("Este arquivo não é um MIDI válido.");
  const u16 = i => (b[i] << 8) | b[i + 1];
  const u32 = i => b[i] * 16777216 + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]);
  const tamCab = u32(p + 4), formato = u16(p + 8), divisao = u16(p + 12);
  const smpte = divisao & 0x8000;
  const ppq = smpte ? ((256 - (divisao >> 8)) * (divisao & 255)) / 2 : divisao || 480;
  p += 8 + tamCab;

  const m = { formato, ppq, nomes: [], notas: [], controles: [], andamentos: [], compassos: [], tons: [], fimTick: 0, truncado: false, canaisBateria: new Set([9]) };
  let trilha = 0, base = 0;
  while (p + 8 <= b.length) {
    const id = String.fromCharCode(b[p], b[p + 1], b[p + 2], b[p + 3]), tam = u32(p + 4);
    const ini = p + 8, fim = Math.min(b.length, ini + tam);
    if (ini + tam > b.length) m.truncado = true;
    if (id === "MTrk") {
      const ultimo = lerTrilha(b, ini, fim, trilha, formato === 2 ? base : 0, m);
      m.fimTick = Math.max(m.fimTick, ultimo);
      if (formato === 2) base = ultimo;
      trilha++;
    }
    p = ini + tam;
  }
  if (!m.notas.length) throw new Error("O arquivo abriu, mas não tem nenhuma nota.");
  if (smpte) m.andamentos = [];
  const porTick = (x, y) => x.tick - y.tick;
  m.notas.sort((x, y) => x.tick - y.tick || x.nota - y.nota);
  m.controles.sort(porTick); m.andamentos.sort(porTick); m.compassos.sort(porTick); m.tons.sort(porTick);
  m.trilhas = trilha;
  m.tempo = criarMapaDeTempo(m.andamentos, ppq);
  return m;
}

function acharCabecalho(b) {
  const lim = Math.min(b.length - 14, 4096);
  for (let i = 0; i <= lim; i++) if (b[i] === 0x4d && b[i + 1] === 0x54 && b[i + 2] === 0x68 && b[i + 3] === 0x64) return i;
  return -1;
}

function lerTrilha(b, p, fim, trilha, tickBase, m) {
  let tick = tickBase, status = 0;
  const abertas = new Map();
  const vlq = () => { let v = 0, c; do { c = b[p++]; v = v * 128 + (c & 127); } while (c & 128 && p < fim); return v; };
  const fechar = (chave, t) => { const f = abertas.get(chave); if (f?.length) { const n = f.shift(); n.dur = Math.max(1, t - n.tick); } };
  while (p < fim) {
    tick += vlq();
    if (p >= fim) break;
    if (b[p] & 128) status = b[p++];
    if (status === 0xff) {
      const tipo = b[p++], tam = vlq(), d = b.subarray(p, Math.min(fim, p + tam)); p += tam; status = 0;
      if (tipo === 0x2f) break;
      if (tipo === 0x03 && m.nomes[trilha] === undefined) m.nomes[trilha] = texto(d);
      else if (tipo === 0x51 && d.length >= 3) m.andamentos.push({ tick, us: (d[0] << 16) | (d[1] << 8) | d[2] });
      else if (tipo === 0x58 && d.length >= 2 && d[0]) m.compassos.push({ tick, num: d[0], den: 2 ** d[1] });
      else if (tipo === 0x59 && d.length >= 2) m.tons.push({ tick, sustenidos: (d[0] << 24) >> 24, menor: d[1] === 1 });
    } else if (status === 0xf0 || status === 0xf7) {
      const tam = vlq(), d = b.subarray(p, Math.min(fim, p + tam)); p += tam; status = 0;
      // Roland GS: "usar este canal como bateria".
      if (d[0] === 0x41 && d[2] === 0x42 && d[3] === 0x12 && d[4] === 0x40 && d[5] >> 4 === 1 && d[6] === 0x15) {
        const q = d[5] & 15, canal = q === 0 ? 9 : q < 10 ? q - 1 : q;
        d[7] ? m.canaisBateria.add(canal) : m.canaisBateria.delete(canal);
      }
    }
    else if (status >= 0x80 && status < 0xf0) {
      const tipo = status & 0xf0, canal = status & 15, d1 = b[p++] & 127;
      const d2 = tipo === 0xc0 || tipo === 0xd0 ? 0 : b[p++] & 127;
      const chave = canal * 128 + d1;
      if (tipo === 0x90 && d2) {
        const n = { tick, dur: 0, nota: d1, vel: d2, canal, trilha };
        m.notas.push(n);
        if (!abertas.has(chave)) abertas.set(chave, []);
        abertas.get(chave).push(n);
      } else if (tipo === 0x80 || tipo === 0x90) fechar(chave, tick);
      else if (tipo !== 0xa0) m.controles.push({ tick, canal, tipo, d1, d2 });
    } else p++;
  }
  for (const f of abertas.values()) for (const n of f) n.dur = Math.max(1, tick - n.tick);
  return tick;
}

function texto(d) {
  let s;
  try { s = new TextDecoder("utf-8", { fatal: true }).decode(d); } catch { s = new TextDecoder("windows-1252").decode(d); }
  return s.replace(/[\0-\x1f]+/g, " ").trim();
}

/** Cria a conversão entre ticks do MIDI e segundos, respeitando todas as mudanças de andamento. */
export function criarMapaDeTempo(andamentos, ppq) {
  const pts = [{ tick: 0, seg: 0, us: 500000 }];
  for (const a of andamentos) {
    const u = pts[pts.length - 1];
    if (a.us <= 0) continue;
    if (a.tick === u.tick) { u.us = a.us; continue; }
    pts.push({ tick: a.tick, seg: u.seg + ((a.tick - u.tick) * u.us) / 1e6 / ppq, us: a.us });
  }
  const achar = (campo, v) => { let i = 0, f = pts.length - 1; while (i < f) { const c = (i + f + 1) >> 1; pts[c][campo] <= v ? (i = c) : (f = c - 1); } return pts[i]; };
  return {
    pontos: pts,
    seg: tick => { const q = achar("tick", tick); return q.seg + ((tick - q.tick) * q.us) / 1e6 / ppq; },
    tick: seg => { const q = achar("seg", seg); return q.tick + ((seg - q.seg) * 1e6 * ppq) / q.us; },
    bpm: seg => 6e7 / achar("seg", seg).us,
  };
}
