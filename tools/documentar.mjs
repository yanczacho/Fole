// Gera docs/Funcoes do codigo.md a partir dos comentários do código, para a lista nunca ficar desatualizada.
import fs from "node:fs";
const v = JSON.parse(fs.readFileSync("package.json")).version, limpar = c => c.replace(/^\/\*\*|\*\/$/g, "").replace(/^\s*\* ?/gm, "").replace(/\s+/g, " ").trim();
let md = `---\ntipo: referência\nsistema: Fole\nversao: ${v}\ntags: [fole, midi, código]\n---\n\n# Funções do código\n\nLista gerada automaticamente pelo comando \`npm run build\`. Não edite à mão: altere o comentário da função no código.\n`, total = 0;
for (const f of ["app", "aprender", "midi", "musica", "peca", "adaptar", "motor", "tela", "pistas", "temas", "notacao", "teoria", "fole", "vinheta", "mecanica", "digitacao", "exercicios", "baixos", "repertorio", "instrumentos", "armazenamento"]) {
  const s = fs.readFileSync(`src/${f}.js`, "utf8"), itens = [];
  for (const m of s.matchAll(/(\/\*\*(?:(?!\*\/)[\s\S])*\*\/)\s*\n\s*(?:export )?(?:(?:async )?function (\w+)|const (\w+)|(?:async )?(\w+)\([^)]*\) \{)/g)) itens.push([m[2] || m[3] || m[4], limpar(m[1])]);
  const cab = s.startsWith("/**\n") ? limpar(s.match(/^\/\*\*[\s\S]*?\*\//)[0]) : ({ instrumentos: "Nomes dos instrumentos em português.", temas: "Temas de cor da interface e das pistas." }[f] ?? "");
  md += `\n## src/${f}.js\n\n${cab}\n\n| Função | O que faz |\n|---|---|\n` + itens.map(([n, d]) => `| \`${n}\` | ${d.replace(/\|/g, "\\|")} |`).join("\n") + "\n"; total += itens.length;
}
fs.writeFileSync("docs/Funcoes do codigo.md", md); console.log("funções documentadas:", total);
