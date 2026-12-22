/**
 * Guarda músicas, ajustes e preferências no próprio navegador. Nada sai do computador.
 * Se o navegador bloquear o armazenamento, o programa continua funcionando sem lembrar.
 */
const BANCO = "fole", VERSAO = 1;
let aberto = null;

function abrir() {
  return (aberto ??= new Promise((ok, erro) => {
    const r = indexedDB.open(BANCO, VERSAO);
    r.onupgradeneeded = () => { r.result.createObjectStore("musicas", { keyPath: "id" }); r.result.createObjectStore("geral"); };
    r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error);
  }));
}
async function pedir(loja, modo, f) {
  try {
    const bd = await abrir();
    return await new Promise((ok, erro) => { const r = f(bd.transaction(loja, modo).objectStore(loja)); r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
  } catch (e) { console.warn("Armazenamento indisponível:", e); return undefined; }
}

/** Identificador de um arquivo pelo conteúdo: o mesmo MIDI recupera os mesmos ajustes, mesmo renomeado. */
export function identificar(bytes) {
  let h = 0x811c9dc5, g = 5381;
  for (const x of bytes) { h = Math.imul(h ^ x, 0x01000193); g = (Math.imul(g, 33) + x) | 0; }
  return (h >>> 0).toString(16) + (g >>> 0).toString(16) + bytes.length.toString(16);
}
/** Lista as músicas guardadas, da mais recente para a mais antiga. */
export const listarMusicas = async () => ((await pedir("musicas", "readonly", s => s.getAll())) || []).sort((a, b) => b.usadaEm - a.usadaEm);
/** Busca uma música guardada pelo identificador. */
export const obterMusica = id => pedir("musicas", "readonly", s => s.get(id));
/** Guarda ou atualiza uma música com seus ajustes. */
export const salvarMusica = m => pedir("musicas", "readwrite", s => s.put(m));
/** Remove uma música da lista (o arquivo original no computador não é tocado). */
export const apagarMusica = id => pedir("musicas", "readwrite", s => s.delete(id));
/** Lê uma preferência geral. */
export const ler = chave => pedir("geral", "readonly", s => s.get(chave));
/** Grava uma preferência geral; undefined apaga. */
export const gravar = (chave, v) => pedir("geral", "readwrite", s => (v === undefined ? s.delete(chave) : s.put(v, chave)));
