# Listens to every recording with Whisper and scores how well it says its line. Keeps going until all lines are heard.
# Usage: python check.py <lines.json> <takes folder> [--wait] [--card]   Result: heard.jsonl in the takes folder.
import difflib, json, os, re, sys, time
from pathlib import Path
lib = os.environ.get('CUDA_LIB') # the folder with the graphics card's libraries, such as torch/lib
if '--card' in sys.argv and lib: os.add_dll_directory(lib); os.environ['PATH'] = f'{lib};' + os.environ['PATH']
import wave
from faster_whisper import WhisperModel

lines, takes = json.loads(Path(sys.argv[1]).read_text('utf-8')), Path(sys.argv[2])
log = takes / 'heard.jsonl'
DEV = dict(zip('कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहंँ', 'k k j j n c c j j n t t d d n t t d d n p f b b m . r l v s s s . n n'.split()))

def skeleton(text):  # consonants only, so "website" and "वेबसाइट" look the same
    t = re.sub('ज़', 'ज', re.sub('फ़', 'फ', re.sub('[ड]़', 'र', text.replace('़', '़')))).replace('़', '').lower()
    for a, b in [('tion', 'sn'), ('sion', 'sn'), ('ture', 'cr'), ('ph', 'f'), ('sh', 's'), ('ch', 'c'), ('ck', 'k'), ('th', 't'), ('kn', 'n'), ('wr', 'r'), ('ight', 't'), ('wh', 'v'), ('qu', 'kv'), ('x', 'ks')]: t = t.replace(a, b)
    t = re.sub('c(?=[eiy])', 's', t); t = re.sub(r'c(?![aeiou]?[कखग])(?=[aoulrt])', 'k', t)
    out = ''.join(DEV.get(c, c if c in 'bdfklmnprstvc' else {'g': 'j', 'z': 'j', 'j': 'j', 'q': 'k', 'w': 'v'}.get(c, '')) for c in t).replace('.', '')
    return re.sub(r'(.)\1+', r'\1', out)

model, done = None, set()
if log.exists(): done = {(r['name'], r['size']) for r in map(json.loads, log.read_text('utf-8').splitlines()) if 'end' in r}
while True:
    left = 0
    for l in lines:
        f = takes / f"{l['name']}.wav"
        if not f.exists(): left += 1; continue
        size = f.stat().st_size
        if (l['name'], size) in done: continue
        model = model or WhisperModel('mobiuslabsgmbh/faster-whisper-large-v3-turbo', device='cuda' if '--card' in sys.argv else 'cpu', compute_type='int8_float16' if '--card' in sys.argv else 'int8', cpu_threads=4, local_files_only=True)
        with wave.open(str(f)) as w: length = w.getnframes() / w.getframerate()
        parts = list(model.transcribe(str(f), language='hi', beam_size=3, condition_on_previous_text=False, word_timestamps=True)[0]); said = ' '.join(s.text.strip() for s in parts)
        words = [w for s in parts for w in s.words]; end = round(float(words[-1].end), 2) if words else None # the voice sometimes adds a hiss after the last word: pack.mjs cuts it
        a, b = skeleton(l['text']), skeleton(said); score = difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()
        r = dict(name=l['name'], size=size, score=round(score, 3), seconds=round(length, 2), end=end, rate=round(len(l['text']) / (length), 1), text=l['text'], heard=said)
        with open(log, 'a', encoding='utf-8') as out: out.write(json.dumps(r, ensure_ascii=False) + '\n')
        done.add((l['name'], size))
    if not left or '--wait' not in sys.argv: break
    time.sleep(15)
last = {r['name']: r for r in map(json.loads, log.read_text('utf-8').splitlines())}
print(len(last), 'heard,', len(lines) - len(last), 'missing')
