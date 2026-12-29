// Gera o arquivo único Fole.html e a lista de funções da documentação.
import { build } from "esbuild"; import fs from "node:fs";
const v = JSON.parse(fs.readFileSync("package.json")).version, b64 = f => fs.readFileSync(f).toString("base64");
const r = await build({ entryPoints: ["src/app.js"], bundle: true, minify: true, format: "iife", target: "chrome110", write: false, charset: "utf8" });
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");
const css = fs.readFileSync("src/estilo.css", "utf8").replace("/*FONTE*/", b64("node_modules/@fontsource-variable/sofia-sans-semi-condensed/files/sofia-sans-semi-condensed-latin-wght-normal.woff2"));
// O relógio interno do sintetizador começa atrasado em relação ao do navegador; aqui ele é acertado a cada bloco de áudio.
const acerto = `{const r=globalThis.registerProcessor;Object.defineProperty(globalThis,"registerProcessor",{configurable:true,writable:true,value:(n,C)=>r(n,class extends C{process(i,o,p){const s=this.core&&this.core.synthesizer;if(s&&Math.abs(s.currentTime-currentTime)>5e-4)s.currentTime=currentTime;return super.process(i,o,p)}})})}\n`;
const worklet = Buffer.concat([Buffer.from(acerto), fs.readFileSync("node_modules/spessasynth_lib/dist/spessasynth_processor.min.js")]).toString("base64");
const partes = { ESTILO: css, VERSAO: v, BANCO: b64("vendor/GeneralUser-GS.sf3"), WORKLET: worklet, ABERTURA: b64("src/dados/abertura.ogg"), FINAL: b64("src/dados/final.ogg"), PROGRAMA: js };
const html = fs.readFileSync("src/index.html", "utf8").replace(/\/\*(ESTILO|VERSAO|BANCO|WORKLET|ABERTURA|FINAL|PROGRAMA)\*\//g, (_, k) => partes[k]);
fs.writeFileSync("Fole.html", html);
console.log("Fole.html", v, (html.length / 1e6).toFixed(1) + " MB");
