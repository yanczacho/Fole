# Converte as saídas MIDI das partituras do projeto Mutopia (domínio público, CC0) em src/dados/partituras.js.
# Uso: python3 tools/extrair-partituras.py pasta-com-os-midis
import mido, sys, json, os
P = {  # arquivo: (anacruse em semínimas, compasso, bpm, tom)
    "ode": (0, 4, 4, 100, "G", 0), "minueto": (0, 3, 4, 116, "G", 0), "preludio": (0, 4, 4, 66, "C", 0),
    "elise": (0.5, 3, 8, 66, "A", 1), "brahms": (0, 3, 4, 108, "Ab", 0), "chopin": (1, 3, 4, 138, "B", 1), "blitz": (0, 2, 4, 126, "G", 0)}
out = {}
for k, (an, num, den, bpm, tom, menor) in P.items():
    m = mido.MidiFile(os.path.join(sys.argv[1], k + ".midi")); T = m.ticks_per_beat; maos = []
    for t in m.tracks:
        a = 0; on = {}; L = []
        for e in t:
            a += e.time
            if e.type == "note_on" and e.velocity: on.setdefault(e.note, []).append(a)
            elif e.type in ("note_off", "note_on") and on.get(e.note): s = on[e.note].pop(0); L.append((round(s / T * 24), max(1, round((a - s) / T * 24)), e.note))
        if L: maos.append(sorted(set(L)))
    comp = []
    for L in maos[:2]:
        ant = 0; s = []
        for t, d, n in L: s.append(f"{t-ant},{d},{n}"); ant = t
        comp.append(" ".join(s))
    out[k] = dict(an=an, num=num, den=den, bpm=bpm, tom=tom, menor=menor, D=comp[0], E=comp[1]); print(k, [len(x) for x in maos])
open("src/dados/partituras.js", "w").write("// Gerado por tools/extrair-partituras.py. Cada nota: avanço, duração (24 = semínima) e altura MIDI.\n// Fonte: Mutopia Project, edições em domínio público (CC0). Ver docs/Musicas.md.\nexport const PARTITURAS = " + json.dumps(out, indent=0) + ";\n")
