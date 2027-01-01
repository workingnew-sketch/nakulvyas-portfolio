# Speaks lines in Nakul's cloned voice with Chatterbox Hindi (MIT licence).
# Usage: python say.py <reference.wav> <lines.json> <output folder> [cuda|cpu]
# lines.json: [{"name": "file name", "text": "what to say", "seed": 1, "cfg": 0.5, "ex": 0.5}]
import json, sys, time
from pathlib import Path
import librosa, numpy as np, soundfile as sf, torch
from safetensors.torch import load_file
from chatterbox.mtl_tts import ChatterboxMultilingualTTS, MTLTokenizer
from chatterbox.models.t3 import T3
from chatterbox.models.t3.modules.t3_config import T3Config
from chatterbox.models.s3gen import S3Gen
from chatterbox.models.voice_encoder import VoiceEncoder

ref, lines, out = sys.argv[1], json.loads(Path(sys.argv[2]).read_text('utf-8')), Path(sys.argv[3])
device = sys.argv[4] if len(sys.argv) > 4 else 'cuda'
model = Path(__file__).parent / 'model'
out.mkdir(parents=True, exist_ok=True)

ve = VoiceEncoder(); ve.load_state_dict(load_file(model / 've.safetensors')); ve.to(device).eval()
t3 = T3(T3Config.multilingual()); t3.load_state_dict(load_file(model / 't3_hi.safetensors')); t3.to(device).eval()
s3 = S3Gen(); print('speech decoder:', s3.load_state_dict(load_file(model / 's3gen_v3.safetensors'), strict=False)); s3.to(device).eval()
tts = ChatterboxMultilingualTTS(t3, s3, ve, MTLTokenizer(str(model / 'grapheme_hi.json')), device)
tts.prepare_conditionals(ref)
if device == 'cuda': # half precision, so that it fits a 4 GB card
    t3.to(torch.bfloat16); tts.conds.t3.to(dtype=torch.bfloat16); torch.cuda.empty_cache()
    print('on the card: %.1f GB' % (torch.cuda.memory_allocated() / 1e9), flush=True)
voice = lambda wav: ve.embeds_from_wavs([librosa.resample(wav, orig_sr=tts.sr, target_sr=16000)], sample_rate=16000).mean(axis=0)
own = voice(sf.read(ref, dtype='float32')[0]); own /= np.linalg.norm(own)

for l in lines:
    if (out / f"{l['name']}.wav").exists(): continue
    if device == 'cuda': # another program wants the card: stop here, and go on later
        free, total = torch.cuda.mem_get_info()
        if total - free - torch.cuda.memory_reserved() > 1.1e9: print('the card is busy', flush=True); sys.exit(5)
    t = time.time(); torch.manual_seed(l.get('seed', 1))
    wav = tts.generate(l['text'], 'hi', cfg_weight=l.get('cfg', 0.5), exaggeration=l.get('ex', 0.5), temperature=l.get('temp', 0.7)).squeeze().cpu().numpy()
    e = voice(wav); same = float(own @ e / np.linalg.norm(e))
    sf.write(out / 'part.wav', wav, tts.sr); (out / 'part.wav').replace(out / f"{l['name']}.wav") # never leaves half a file
    with open(out / 'log.jsonl', 'a', encoding='utf-8') as f: f.write(json.dumps({'name': l['name'], 'seed': l.get('seed', 1), 'seconds': round(len(wav) / tts.sr, 2), 'same': round(same, 3)}) + '\n')
    print(f"{l['name']}: {len(wav) / tts.sr:.1f} s of speech in {time.time() - t:.0f} s, same voice {same:.2f}", flush=True)
if device == 'cuda': print('graphics memory used: %.1f GB' % (torch.cuda.max_memory_allocated() / 1e9))
