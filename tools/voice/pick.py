# Picks the best take of every line: said right, sounds like Nakul, and not stretched. Usage: python pick.py <lines.json> <takes folder>
import json, sys
from pathlib import Path
lines, takes = json.loads(Path(sys.argv[1]).read_text('utf-8')), Path(sys.argv[2])
read = lambda f: {r['name']: r for r in map(json.loads, (takes / f).read_text('utf-8').splitlines())}
made, heard, picks, weak = read('log.jsonl'), read('heard.jsonl'), {}, []
def worth(name, text):
    h, m = heard[name], made[name]; rate = len(text) / m['seconds']
    return h['score'] + 0.8 * min(0, m['same'] - 0.9) - 0.05 * max(0, 8 - rate) - 0.05 * max(0, rate - 15)
for l in lines:
    all_ = [n for n in made if n.split('~')[0] == l['name'] and n in heard]
    if not all_: weak.append((0, l['name'], l['text'], 'no take')); continue
    best = max(all_, key=lambda n: worth(n, l['text'])); picks[l['name']] = best
    w = worth(best, l['text'])
    if w < 0.84: weak.append((round(w, 2), best, l['text'], f"{heard[best]['heard']} ({made[best]['seconds']} s, same voice {made[best]['same']})"))
(takes / 'picks.json').write_text(json.dumps(picks), 'utf-8')
print(len(picks), 'picked,', sum(a != b for a, b in picks.items()), 'from new takes,', len(weak), 'still weak')
for w in sorted(weak): print(*w, sep=' | ')
