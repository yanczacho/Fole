/** Nomes em português dos 128 instrumentos General MIDI, agrupados por família. */
export const FAMILIAS = [
  ["Pianos", "Piano de cauda|Piano brilhante|Piano elétrico de cauda|Piano honky-tonk|Piano elétrico 1|Piano elétrico 2|Cravo|Clavinete"],
  ["Percussão melódica", "Celesta|Glockenspiel|Caixinha de música|Vibrafone|Marimba|Xilofone|Sinos tubulares|Saltério"],
  ["Órgãos e acordeons", "Órgão Hammond|Órgão percussivo|Órgão de rock|Órgão de igreja|Harmônio|Acordeon|Gaita de boca|Bandoneon"],
  ["Violões e guitarras", "Violão de nylon|Violão de aço|Guitarra de jazz|Guitarra limpa|Guitarra abafada|Guitarra saturada|Guitarra distorcida|Harmônicos de guitarra"],
  ["Baixos", "Baixo acústico|Baixo elétrico (dedo)|Baixo elétrico (palheta)|Baixo fretless|Baixo slap 1|Baixo slap 2|Baixo sintetizado 1|Baixo sintetizado 2"],
  ["Cordas", "Violino|Viola de arco|Violoncelo|Contrabaixo|Cordas em trêmulo|Cordas em pizzicato|Harpa|Tímpanos"],
  ["Conjuntos", "Cordas 1|Cordas 2|Cordas sintetizadas 1|Cordas sintetizadas 2|Coro (ah)|Vozes (oh)|Voz sintetizada|Golpe de orquestra"],
  ["Metais", "Trompete|Trombone|Tuba|Trompete com surdina|Trompa|Naipe de metais|Metais sintetizados 1|Metais sintetizados 2"],
  ["Palhetas", "Sax soprano|Sax alto|Sax tenor|Sax barítono|Oboé|Corne inglês|Fagote|Clarinete"],
  ["Flautas", "Flautim|Flauta transversal|Flauta doce|Flauta de Pã|Sopro em garrafa|Shakuhachi|Assobio|Ocarina"],
  ["Solos sintetizados", "Onda quadrada|Onda dente de serra|Calíope|Chiff|Charango sintetizado|Voz solo|Quintas|Baixo e solo"],
  ["Ambientes sintetizados", "Nova era|Quente|Polissintetizador|Coro espacial|Arco|Metálico|Halo|Varredura"],
  ["Efeitos sintetizados", "Chuva|Trilha sonora|Cristal|Atmosfera|Brilho|Duendes|Ecos|Ficção científica"],
  ["Instrumentos do mundo", "Sitar|Banjo|Shamisen|Koto|Kalimba|Gaita de foles|Rabeca|Shanai"],
  ["Percussivos", "Sininho|Agogô|Tambor de aço|Bloco de madeira|Taiko|Tom melódico|Tambor sintetizado|Prato reverso"],
  ["Efeitos sonoros", "Ruído de traste|Respiração|Mar|Pássaros|Telefone|Helicóptero|Aplausos|Tiro"],
].map(([nome, l]) => ({ nome, itens: l.split("|") }));

const NOMES = FAMILIAS.flatMap(f => f.itens);

/** Nome em português de um instrumento pelo número do programa MIDI (0 a 127). */
export const nomeDoInstrumento = programa => NOMES[programa] ?? `Instrumento ${programa + 1}`;
