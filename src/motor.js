/**
 * Motor de som: agenda as notas no sintetizador SoundFont e mantém a posição da música.
 * A posição é contada em segundos da música; a velocidade só muda a conversão para o relógio de áudio.
 */
import { WorkletSynthesizer } from "spessasynth_lib";

const ANTECEDENCIA = 0.14, PASSO_MS = 25;
const CANAL_METRONOMO = 0, PRIMEIRO_CANAL = 2;

/** Sintetizador único do programa. Cada treino usa o seu Motor, e todos tocam por aqui. */
export class Som {
  constructor() { this.motores = []; this.livre = PRIMEIRO_CANAL; this.volume = 0.8; this.pronto = false; this.ajuste = 0; }

  /** Tempo entre o cálculo do som e ele sair na caixa: limitador, placa de som e o ajuste fino do usuário, em segundos. */
  atraso() { return 0.006 + Math.min(0.5, this.ctx.outputLatency || 0) + this.ajuste; }

  /** Cria a saída de áudio, que serve às frases do fole antes de o banco de sons ficar pronto. */
  preparar() {
    if (this.ctx) return; this.ctx = new AudioContext({ latencyHint: "interactive" });
    this.limite = this.ctx.createDynamicsCompressor(); this.limite.threshold.value = -3; this.limite.ratio.value = 12; this.limite.attack.value = 0.003; this.limite.release.value = 0.15; this.limite.connect(this.ctx.destination);
  }

  /** Guarda as frases curtas do fole. frases: { nome: Uint8Array em Ogg Opus }. */
  async carregarVinhetas(frases) { this.preparar(); this.vinhetas = {}; for (const [n, b] of Object.entries(frases)) this.vinhetas[n] = await this.ctx.decodeAudioData(b.buffer); }

  /** Toca uma frase do fole; a anterior, se ainda soar, some depressa. Se o navegador ainda segura o som, ela sai assim que ele liberar. */
  vinheta(nome) {
    const b = this.vinhetas?.[nome]; if (!b) return; const c = this.ctx; if (c.state === "suspended") c.resume(); const t = c.currentTime + 0.005;
    if (this.frase) { const { f, g } = this.frase; g.gain.setTargetAtTime(0, t, 0.02); f.stop(t + 0.12); }
    const f = c.createBufferSource(), g = c.createGain(); f.buffer = b; g.gain.value = Math.min(1, this.volume) * 0.18; f.connect(g).connect(this.limite); f.start(t); const eu = (this.frase = { f, g, nome }); f.onended = () => { if (this.frase === eu) this.frase = null; };
  }

  /** Prepara o áudio e carrega o banco de sons padrão. */
  async iniciar(motorBase64, banco) {
    this.preparar();
    // Aberto como arquivo local, o navegador só aceita o módulo de áudio embutido em data:.
    await this.ctx.audioWorklet.addModule("data:text/javascript;base64," + motorBase64);
    this.synth = new WorkletSynthesizer(this.ctx);
    this.saida = this.ctx.createGain(); this.saida.gain.value = this.volume;
    this.synth.connect(this.saida); this.saida.connect(this.limite);
    await this.synth.soundBankManager.addSoundBank(banco, "padrao");
    await this.synth.isReady;
    this.synth.midiChannels[CANAL_METRONOMO].setDrums(true);
    this.pronto = true;
  }

  /** Põe outro SoundFont na frente do padrão; instrumentos que faltarem nele continuam vindo do padrão. */
  async carregarBancoExtra(banco) {
    this.pausarTudo();
    await this.synth.soundBankManager.addSoundBank(banco, "extra");
    this.synth.soundBankManager.priorityOrder = ["extra", "padrao"];
    this.motores.forEach(m => m.prepararCanais(m.canais));
  }

  /** Volta a usar só o banco de sons padrão. */
  async removerBancoExtra() { this.pausarTudo(); await this.synth.soundBankManager.deleteSoundBank("extra"); this.motores.forEach(m => m.prepararCanais(m.canais)); }

  definirVolume(v) { this.volume = v; if (this.saida) this.saida.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02); }

  pausarTudo() { this.motores.forEach(m => m.pausar()); }

  /** Reserva um canal do sintetizador. */
  novoCanal() { return this.livre++; }

  /** Pede canais novos ao sintetizador e espera ele confirmar. O pedido é assíncrono: a lista só cresce depois da resposta. */
  async garantirCanais(n) {
    this.pedidos ??= this.synth.midiChannels.length;
    while (this.pedidos < n) { this.synth.addNewChannel(); this.pedidos++; }
    for (let k = 0; k < 200 && this.synth.midiChannels.length < n; k++) await new Promise(r => setTimeout(r, 10));
  }

  clique(tipo, time) {
    this.synth.noteOn(CANAL_METRONOMO, tipo === 2 ? 76 : 77, tipo === 2 ? 120 : 90, { time });
    this.synth.noteOff(CANAL_METRONOMO, tipo === 2 ? 76 : 77, { time: time + 0.08 });
  }
}

/** Toca uma música, ou duas partes sincronizadas dela, com posição, velocidade e repetição próprias. */
export class Motor {
  constructor(som) {
    this.som = som; som.motores.push(this); this.mapa = [];
    this.canais = []; this.eventos = []; this.i = 0; this.ativas = new Map(); this.ancoras = [{ t: 0, pos: 0 }];
    this.tocando = false; this.velocidade = 1; this.laco = null; this.fim = 0; this.parada = 0; this.metronomo = false; this.cliques = [];
    this.aoTerminar = () => {};
  }
  get ctx() { return this.som.ctx; }
  get synth() { return this.som.synth; }
  get pronto() { return this.som.pronto; }

  /** Define os canais da música: bateria ou não, controles do arquivo, volume e instrumento escolhido. */
  prepararCanais(canais) {
    this.canais = canais;
    if (!this.pronto) return;
    while (this.mapa.length < canais.length) this.mapa.push(this.som.novoCanal());
    const precisa = Math.max(-1, ...this.mapa.slice(0, canais.length)) + 1;
    if (precisa > this.synth.midiChannels.length) { this.som.garantirCanais(precisa).then(() => { if (this.canais === canais && precisa <= this.synth.midiChannels.length) { this.prepararCanais(canais); if (this.tocando) this.irPara(this.posicao()); } }); return; }
    canais.forEach((c, k) => {
      const ch = this.synth.midiChannels[this.mapa[k]];
      ch.setDrums(!!c.bateria); ch.setSystemParameter("gain", c.volume);
    });
    this.aplicarEstado(this.posicao(), this.ctx.currentTime);
  }

  /** Muda o volume de uma parte sem interromper a música. */
  volumeDoCanal(k, v) { if (this.canais[k]) this.canais[k].volume = v; this.synth?.midiChannels[this.mapa[k]]?.setSystemParameter("gain", v); }

  /** Troca as notas agendadas (por exemplo, ao transpor) mantendo a posição atual. */
  definirNotas(notas, fim, cliques) {
    const ev = [];
    for (const n of notas) {
      if (!n.som) continue;
      const vel = Math.max(1, Math.min(127, Math.round(n.vel * n.som)));
      ev.push({ seg: n.ini, ordem: 2, canal: n.parte, nota: n.nota, vel });
      ev.push({ seg: n.fim, ordem: 0, canal: n.parte, nota: n.nota });
    }
    this.canais.forEach((c, canal) => c.controles.forEach(x => ev.push({ seg: x.seg, ordem: 1, canal, controle: x })));
    cliques.forEach(c => ev.push({ seg: c.seg, ordem: 3, clique: c.forte ? 2 : 1 }));
    this.eventos = ev.sort((a, b) => a.seg - b.seg || a.ordem - b.ordem);
    this.cliques = cliques; this.fim = fim;
    if (this.tocando) this.irPara(this.posicao());
  }

  /** Posição atual em segundos da música. Com visual=true, desconta o atraso da saída de som. */
  posicao(visual = false) {
    if (!this.tocando) return this.parada;
    const t = this.ctx.currentTime - (visual ? this.som.atraso() : 0);
    let a = this.ancoras[0];
    for (const x of this.ancoras) if (x.t <= t) a = x;
    return a.pos + (t - a.t) * this.velocidade;
  }

  /** Começa a tocar da posição atual; contagem é o número de batidas antes da música e o intervalo entre elas. */
  async tocar(contagem = null) {
    if (!this.pronto || this.tocando) return;
    await this.ctx.resume();
    if (this.laco && (this.parada < this.laco.a - 0.01 || this.parada >= this.laco.b - 0.02)) this.parada = this.laco.a;
    if (this.parada >= this.fim - 0.02) this.parada = this.laco ? this.laco.a : 0;
    let t0 = this.ctx.currentTime + 0.06;
    if (contagem) {
      for (let k = 0; k < contagem.batidas; k++) this.som.clique(k === 0 ? 2 : 1, t0 + (k * contagem.intervalo) / this.velocidade);
      t0 += (contagem.batidas * contagem.intervalo) / this.velocidade;
    }
    this.comecarEm(this.parada, t0);
    this.tocando = true;
    this.relogio = setInterval(() => this.agendar(), PASSO_MS);
    this.agendar();
  }

  comecarEm(pos, t) {
    this.ancoras = [{ t, pos }];
    this.aplicarEstado(pos, t - 0.01);
    this.i = this.indiceEm(pos);
  }

  indiceEm(pos) {
    let a = 0, b = this.eventos.length;
    while (a < b) { const c = (a + b) >> 1; this.eventos[c].seg < pos - 1e-4 ? (a = c + 1) : (b = c); }
    return a;
  }

  /** Pausa e silencia, guardando a posição. */
  pausar() {
    if (!this.tocando) return;
    this.parada = Math.max(0, this.posicao());
    this.tocando = false; clearInterval(this.relogio);
    this.silenciar();
  }

  silenciar() {
    const t = this.ctx.currentTime;
    for (const [chave] of this.ativas) this.synth.noteOff(this.mapa[chave >> 7], chave & 127);
    this.ativas.clear();
    // As notas já agendadas para os próximos milissegundos também precisam parar.
    for (let k = 0; k < this.canais.length; k++) if (this.mapa[k] < this.synth.midiChannels.length) for (const q of [0, ANTECEDENCIA + 0.02]) {
      this.synth.controllerChange(this.mapa[k], 64, 0, { time: t + q });
      this.synth.controllerChange(this.mapa[k], 123, 0, { time: t + q });
    }
    this.synth.controllerChange(CANAL_METRONOMO, 120, 0, { time: t });
  }

  /** Vai para outro ponto da música, tocando ou parado. */
  irPara(pos) {
    pos = Math.max(0, Math.min(this.fim, pos));
    if (this.tocando) { this.silenciar(); this.comecarEm(pos, this.ctx.currentTime + ANTECEDENCIA + 0.04); }
    else this.parada = pos;
  }

  /** Muda a velocidade (1 = original) sem saltar de posição. */
  definirVelocidade(v) {
    if (this.tocando) { const t = this.ctx.currentTime, pos = this.posicao(); this.velocidade = v; this.ancoras = [{ t, pos }]; }
    else this.velocidade = v;
  }

  /** Define o trecho que se repete, em segundos da música, ou null para tocar tudo. */
  definirLaco(l) { this.laco = l && l.b > l.a + 0.1 ? l : null; }

  agendar() {
    const agora = this.ctx.currentTime, lim = agora + ANTECEDENCIA;
    for (let voltas = 0; voltas < 8; voltas++) {
      const a = this.ancoras[this.ancoras.length - 1], fim = this.laco && a.pos < this.laco.b ? this.laco.b : this.fim;
      const quando = seg => a.t + (seg - a.pos) / this.velocidade;
      while (this.i < this.eventos.length && this.eventos[this.i].seg < fim - 1e-4 && quando(this.eventos[this.i].seg) <= lim) this.enviar(this.eventos[this.i], quando(this.eventos[this.i++].seg));
      const tFim = quando(fim);
      if (tFim > lim) break;
      for (const [chave] of this.ativas) this.synth.noteOff(this.mapa[chave >> 7], chave & 127, { time: tFim });
      this.ativas.clear();
      if (!this.laco) {
        if (agora >= tFim + 0.05) { this.pausar(); this.parada = this.fim; this.aoTerminar(); }
        break;
      }
      this.aplicarEstado(this.laco.a, tFim);
      this.ancoras.push({ t: tFim, pos: this.laco.a });
      if (this.ancoras.length > 4) this.ancoras.shift();
      this.i = this.indiceEm(this.laco.a);
    }
  }

  enviar(e, time) {
    const op = { time: Math.max(time, this.ctx.currentTime) };
    if (e.clique) { if (this.metronomo) this.som.clique(e.clique, op.time); return; }
    const ch = this.mapa[e.canal]; if (ch === undefined || ch >= this.synth.midiChannels.length) return;
    if (e.controle) { if (!(this.canais[e.canal].instrumento && trocaInstrumento(e.controle))) this.enviarControle(ch, e.controle, op); return; }
    const chave = e.canal * 128 + e.nota, q = this.ativas.get(chave) || 0;
    if (e.ordem === 2) { this.synth.noteOn(ch, e.nota, e.vel, op); this.ativas.set(chave, q + 1); }
    else if (q) { this.synth.noteOff(ch, e.nota, op); q > 1 ? this.ativas.set(chave, q - 1) : this.ativas.delete(chave); }
  }

  enviarControle(ch, c, op) {
    if (c.tipo === 0xb0) { if (c.d1 < 120) this.synth.controllerChange(ch, c.d1, c.d2, op); }
    else if (c.tipo === 0xc0) this.synth.programChange(ch, c.d1, op);
    else if (c.tipo === 0xe0) this.synth.pitchWheel(ch, c.d1 | (c.d2 << 7), op);
    else if (c.tipo === 0xd0) this.synth.channelPressure(ch, c.d1, op);
  }

  /** Recompõe instrumento, volume, pedal e afinação de cada canal como estariam naquele ponto da música. */
  aplicarEstado(pos, time) {
    if (!this.pronto) return;
    const op = { time: Math.max(time, this.ctx.currentTime) };
    this.canais.forEach((c, k) => {
      if (!(this.mapa[k] < this.synth.midiChannels.length)) return;
      const ch = this.mapa[k], cc = new Map([[7, 100], [10, 64], [11, 127], [1, 0], [64, 0], [91, 40], [93, 0]]);
      let programa = c.programaInicial ?? 0, banco = 0, bancoLsb = 0, roda = 8192; const ordem = [];
      for (const x of c.controles) {
        if (x.seg > pos + 1e-4) break;
        if (x.tipo === 0xc0) programa = x.d1;
        else if (x.tipo === 0xe0) roda = x.d1 | (x.d2 << 7);
        else if (x.tipo === 0xb0 && x.d1 < 120) {
          if (x.d1 === 0) banco = x.d2; else if (x.d1 === 32) bancoLsb = x.d2;
          else if ([6, 38, 98, 99, 100, 101].includes(x.d1)) ordem.push(x); else cc.set(x.d1, x.d2);
        }
      }
      if (c.instrumento) { banco = c.instrumento.banco; bancoLsb = 0; programa = c.instrumento.programa; }
      this.synth.controllerChange(ch, 0, banco, op); this.synth.controllerChange(ch, 32, bancoLsb, op);
      this.synth.programChange(ch, programa, op);
      for (const x of ordem) this.synth.controllerChange(ch, x.d1, x.d2, op);
      for (const [n, v] of cc) this.synth.controllerChange(ch, n, v, op);
      this.synth.pitchWheel(ch, roda, op);
    });
  }
}

const trocaInstrumento = c => c.tipo === 0xc0 || (c.tipo === 0xb0 && (c.d1 === 0 || c.d1 === 32));
