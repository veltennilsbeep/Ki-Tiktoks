# python3 scripts/el2words.py <n>: f<n>/plan/scribe_el.json (ElevenLabs words.json) -> f<n>/plan/scribe_words.json
import json, sys
n = sys.argv[1]; d = json.load(open(f'f{n}/plan/scribe_el.json'))
ws = d['words'] if isinstance(d, dict) and 'words' in d else d
W = [{'w': w['text'], 'start': float(w['start']), 'end': float(w['end'])} for w in ws if w.get('type', 'word') == 'word']
json.dump(W, open(f'f{n}/plan/scribe_words.json', 'w'), ensure_ascii=False); print(len(W), 'Wörter')
