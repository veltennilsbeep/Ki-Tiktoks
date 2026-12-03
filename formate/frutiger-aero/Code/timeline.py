# Wortzeiten aus der ElevenLabs-Transkription (Rohaudio) -> Pausen kürzen + Tempo -> timeline.json
import json
W = [('Eigentlich', 0.0, 0.488), ('gäbe', 0.546, 0.801), ('es', 0.836, 0.917), ('heute', 0.975, 1.231), ('Luftschiffe,', 1.277, 2.009), ('die', 2.101, 2.218), ('160', 2.252, 3.042), ('Tonnen', 3.088, 3.379), ('transportieren', 3.425, 4.133), ('können.', 4.191, 4.772), ('So', 5.155, 5.341), ('sollte', 5.399, 5.666), ('die', 5.712, 5.805), ('Zukunft', 5.863, 6.362), ('aussehen:', 6.409, 7.175), ('Riesige', 7.5, 7.953), ('Luftschiffe,', 7.999, 8.766), ('so', 8.882, 9.021), ('groß', 9.067, 9.369), ('wie', 9.427, 9.52), ('Ozeandampfer,', 9.601, 10.762), ('schweben', 10.89, 11.297), ('lautlos', 11.355, 11.877), ('übers', 11.935, 12.144), ('Land', 12.225, 12.539), ('und', 12.783, 12.957), ('bringen', 13.026, 13.317), ('Turbinen', 13.375, 13.955), ('und', 14.071, 14.211), ('ganze', 14.269, 14.57), ('Fabrikteile', 14.617, 15.36), ('direkt', 15.406, 15.766), ('ans', 15.824, 16.01), ('Ziel.', 16.126, 16.718), ('Ohne', 17.159, 17.438), ('Straßen.', 17.461, 18.239), ('Ohne', 18.448, 18.727), ('Häfen.', 18.785, 19.458), ('Der', 19.899, 20.05), ('Trick:', 20.108, 20.631), ('Das', 20.782, 20.956), ('Luftschiff', 21.014, 21.502), ('schwebt', 21.548, 21.943), ('in', 21.989, 22.047), ('rund', 22.094, 22.314), ('100', 22.361, 22.686), ('Metern', 22.744, 23.069), ('Höhe,', 23.115, 23.533), ('hängt', 23.707, 23.963), ('an', 24.033, 24.114), ('einem', 24.172, 24.358), ('einzigen', 24.427, 24.88), ('Seil,', 24.927, 25.356), ('und', 25.53, 25.67), ('Winden', 25.728, 26.122), ('lassen', 26.192, 26.436), ('die', 26.459, 26.529), ('Fracht', 26.587, 26.877), ('einfach', 26.97, 27.353), ('herunter.', 27.376, 28.189), ('1996', 28.793, 30.592), ('wird', 30.638, 30.778), ('die', 30.801, 30.894), ('CargoLifter', 30.964, 31.846), ('AG', 32.02, 32.31), ('gegründet.', 32.519, 33.378), ('Der', 33.704, 33.843), ('Plan:', 33.889, 34.505), ('der', 34.83, 34.969), ('CL160.', 35.027, 36.699), ('260', 36.908, 37.872), ('Meter', 37.93, 38.22), ('lang,', 38.266, 38.58), ('gefüllt', 38.661, 39.125), ('mit', 39.207, 39.334), ('550.000', 39.381, 40.762), ('Kubikmetern', 40.832, 41.529), ('Helium.', 41.587, 42.365), ('In', 42.968, 43.096), ('Brandenburg', 43.142, 43.688), ('baut', 43.746, 43.92), ('die', 43.944, 44.025), ('Firma', 44.083, 44.35), ('dafür', 44.396, 44.687), ('die', 44.71, 44.791), ('größte', 44.837, 45.267), ('freitragende', 45.313, 45.998), ('Halle', 46.045, 46.254), ('der', 46.3, 46.393), ('Welt,', 46.428, 46.869), ('107', 46.939, 47.566), ('Meter', 47.6, 47.867), ('hoch.', 47.902, 48.425), ('Doch', 48.75, 48.947), ('das', 48.97, 49.087), ('große', 49.145, 49.435), ('Luftschiff', 49.481, 49.957), ('kommt', 50.027, 50.248), ('nie.', 50.306, 50.747), ('Zur', 51.13, 51.292), ('Expo', 51.35, 51.78), ('2000', 51.861, 52.674), ('sollte', 52.767, 53.092), ('es', 53.138, 53.22), ('fertig', 53.278, 53.614), ('sein,', 53.661, 54.009), ('dann', 54.125, 54.299), ('wird', 54.346, 54.474), ('der', 54.508, 54.601), ('Erstflug', 54.671, 55.217), ('immer', 55.286, 55.495), ('weiter', 55.53, 55.797), ('verschoben.', 55.844, 56.54), ('Geld', 56.981, 57.225), ('verdient', 57.272, 57.597), ('die', 57.62, 57.701), ('Firma', 57.759, 58.096), ('in', 58.154, 58.235), ('der', 58.282, 58.386), ('Zeit', 58.444, 58.676), ('kaum.', 58.746, 59.338), ('Im', 59.849, 60.011), ('Juni', 60.081, 60.406), ('2002', 60.499, 61.498), ('ist', 61.579, 61.765), ('CargoLifter', 61.835, 62.589), ('pleite.', 62.636, 63.367), ('Und', 63.808, 63.983), ('die', 64.006, 64.099), ('Halle?', 64.145, 64.644), ('Sie', 64.853, 64.993), ('wird', 65.039, 65.167), ('für', 65.213, 65.318), ('17,5', 65.353, 66.038), ('Millionen', 66.084, 66.514), ('Euro', 66.583, 66.839), ('verkauft.', 66.897, 67.663), ('Heute', 67.872, 68.162), ('stehen', 68.197, 68.464), ('darin', 68.499, 68.719), ('Palmen,', 68.789, 69.312), ('ein', 69.346, 69.462), ('Strand', 69.509, 69.915), ('und', 70.008, 70.113), ('ein', 70.171, 70.252), ('künstlicher', 70.31, 70.891), ('Himmel:', 70.925, 71.413), ('Tropical', 71.622, 72.121), ('Islands.', 72.214, 72.969), ('Die', 73.247, 73.387), ('Zukunft', 73.456, 73.979), ('ist', 74.014, 74.106), ('doch', 74.13, 74.269), ('gekommen,', 74.304, 74.884), ('nur', 74.966, 75.128), ('anders', 75.175, 75.43), ('als', 75.5, 75.616), ('gedacht.', 75.674, 76.347), ('Hättest', 76.591, 76.904), ('du', 76.928, 76.986), ('an', 77.044, 77.102), ('das', 77.137, 77.253), ('Luftschiff', 77.311, 77.706), ('geglaubt?', 77.752, 78.669)]

MAXGAP, KEEP, TEMPO, LEAD = 0.42, 0.34, 1.06, 0.15
# Behaltene Rohaudio-Abschnitte: Sprache + auf KEEP gekürzte Pausen
keep = []  # (raw_start, raw_end)
cur_s = max(0.0, W[0][1] - LEAD); cur_e = W[0][2]
for (_, s, e) in W[1:]:
    gap = s - cur_e
    if gap > MAXGAP:
        keep.append((cur_s, cur_e + KEEP / 2)); cur_s = s - KEEP / 2
    cur_e = e
keep.append((cur_s, cur_e + 0.6))
def remap(t):
    acc = 0.0
    for (a, b) in keep:
        if t <= b: return (acc + max(0.0, t - a)) / TEMPO
        acc += b - a
    return acc / TEMPO
total = sum(b - a for a, b in keep) / TEMPO
words = [{"w": w, "t": round(remap(s), 3)} for (w, s, e) in W]
idx = {w: i for i, w in enumerate([x[0] for x in W])}
def T(i): return words[i]["t"]
# Abschnitte (Wortindex des ersten Wortes) -> Szenen
SEG = [("hook", 0), ("vision", 10), ("funktion", 38), ("labor", 60), ("specs", 70), ("halle", 78), ("bruch", 93), ("verkauf", [i for i,x in enumerate(W) if x[0]=="Und"][0]), ("tropical", [i for i,x in enumerate(W) if x[0]=="Heute"][0])]
segs = []
for k, (name, i0) in enumerate(SEG):
    st = 0.0 if k == 0 else round(T(i0) - 0.12, 3)
    en = round(total + 0.4, 3) if k == len(SEG) - 1 else round(T(SEG[k + 1][1]) - 0.12, 3)
    segs.append({"name": name, "start": st, "end": en})
json.dump({"words": words, "segments": segs, "keep": keep, "tempo": TEMPO, "duration": round(total + 0.4, 3)}, open("/home/claude/aero/timeline.json", "w"), ensure_ascii=False, indent=1)
for s in segs: print(f"{s['name']:9s} {s['start']:6.2f} – {s['end']:6.2f}  ({s['end']-s['start']:.2f}s)  erstes Wort: {words[[x[1] for x in SEG if x[0]==s['name']][0]]['w']}")
print("Gesamt", round(total + 0.4, 2))
