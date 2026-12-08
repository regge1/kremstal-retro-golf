#!/usr/bin/env python3
"""Übernimmt einen Export des Werkzeugs „Bahnen prüfen“ fest ins Spiel.

Aufruf (im Projektordner):
    python werkzeug/bahnen-uebernehmen.py                       # liest referenz/kremstal-bahnen.json
    python werkzeug/bahnen-uebernehmen.py pfad/zur/datei.json

Schreibt bahnen-edits.js neu: Zahlen auf 2 Nachkommastellen, eine Zeile pro Loch,
damit Änderungen im Git-Verlauf gut lesbar sind. Die Datei nie von Hand bearbeiten.
"""
import json, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
QUELLE = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'referenz' / 'kremstal-bahnen.json'
ZIEL = ROOT / 'bahnen-edits.js'

def runden(o):
    if isinstance(o, float):
        v = round(o, 2)
        return int(v) if v == int(v) else v
    if isinstance(o, list): return [runden(x) for x in o]
    if isinstance(o, dict): return {k: runden(v) for k, v in o.items()}
    return o

def kurz(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':'))

def zeilen(liste, pro_zeile=12):
    """Lange Listen (Bäume) in Blöcke zu je pro_zeile Einträgen teilen."""
    return [','.join(kurz(x) for x in liste[i:i + pro_zeile]) for i in range(0, len(liste), pro_zeile)]

def main():
    d = runden(json.loads(QUELLE.read_text(encoding='utf-8')))
    holes = d.get('holes', {})
    trees = d.get('trees', {'add': [], 'del': []})
    ob = d.get('ob', {})
    signs = d.get('signs', {})
    out = ['/* AUTOMATISCH ERZEUGT mit werkzeug/bahnen-uebernehmen.py – nicht von Hand bearbeiten.',
           '   Quelle: Export des Werkzeugs „Bahnen prüfen“ (kremstal-bahnen.json).',
           '   holes[i]: pts, fw, rw, green, pin, bunkers, pots, water, deep, flowers, waste, tee (lokale Bahnkoordinaten), patches (Welt)',
           '   trees: add [[x,y,art,radius]], del [[x,y]] (Welt)   ob[i]: Aus-Linien [[[x,y],…],…] (Welt)   signs[i]: OB-Schilder [[x,y],…] (Welt) */',
           'const COURSE_EDITS = {', '"holes":{']
    keys = sorted(holes, key=int)
    out += [f'{kurz(k)}:{kurz(holes[k])}' + (',' if n < len(keys) - 1 else '') for n, k in enumerate(keys)]
    out.append('},')
    for name in ('add', 'del'):
        bl = zeilen(trees.get(name, []))
        out.append(('"trees":{' if name == 'add' else '') + f'"{name}":[')
        out += [z + (',' if n < len(bl) - 1 else '') for n, z in enumerate(bl)]
        out.append('],' if name == 'add' else ']},')
    out.append(f'"ob":{kurz(ob)}' + (',' if 'signs' in d else ''))
    if 'signs' in d: out.append(f'"signs":{kurz(signs)}')
    out.append('};')
    js = '\n'.join(out) + '\n'
    # Kontrolle: Ergebnis muss wieder genau dieselben Daten liefern
    body = js[js.index('const COURSE_EDITS = ') + len('const COURSE_EDITS = '):js.rindex(';')]
    assert json.loads(body) == d, 'Kontrolle fehlgeschlagen'
    ZIEL.write_text(js, encoding='utf-8')
    print(f'{ZIEL.name} geschrieben: {len(keys)} Löcher, {len(trees.get("add", []))} Bäume neu, '
          f'{len(trees.get("del", []))} Bäume entfernt, Aus-Linien bei {len(ob)} Löchern, '
          f'OB-Schilder bei {len(signs)} Löchern.')

if __name__ == '__main__':
    main()
