"""Render Line 1 PA clips. Same toolchain and model as generate-pa.py."""
from pathlib import Path
import os, json, hashlib, subprocess
import numpy as np
from supertonic import TTS

root = Path(__file__).resolve().parents[1]
tts = TTS(model='supertonic-3', model_dir=os.getenv('VOICE_MODEL_DIR'), intra_op_num_threads=6)
sr = tts.sample_rate
styles = {lang: tts.get_voice_style(voice_name=voice) for lang,voice in [('ko','F1'),('en','M1')]}
messages = {
 '144': ('이 열차는 영등포행, 일호선 열차입니다. 다음 역은 개봉역입니다.', 'This train is bound for Yeongdeungpo.'),
 '143': ('이번 역은 개봉, 개봉역입니다. 내리실 문은 오른쪽입니다.', 'This stop is Gaebong. The doors are on your right.'),
 '142': ('이번 역은 구일, 구일역입니다. 내리실 문은 왼쪽입니다.', 'This stop is Guil. The doors are on your left.'),
 '141': ('이번 역은 구로, 구로역입니다. 내리실 문은 오른쪽입니다. 수원, 천안 방면으로 가실 고객께서는 이번 역에서 갈아타시기 바랍니다.', 'This stop is Guro. The doors are on your right. You can transfer to trains for Suwon and Cheonan.'),
 '140': ('이번 역은 신도림, 신도림역입니다. 내리실 문은 왼쪽입니다. 이호선으로 갈아타실 고객께서는 이번 역에서 내리시기 바랍니다.', 'This stop is Sindorim. The doors are on your left. You can transfer to line two.'),
 '139': ('이번 역은 이 열차의 마지막 역인, 영등포, 영등포역입니다. 내리실 문은 왼쪽입니다. 잊으신 물건이 없는지 살펴보시기 바랍니다. 감사합니다.', 'This stop is Yeongdeungpo, the last stop. Please take all your belongings with you.'),
 'oneclose': ('출입문 닫습니다.', ''),
 'west139': ('이 열차는 오류동행, 일호선 열차입니다. 다음 역은 신도림역입니다.', 'This train is bound for Oryu-dong.'),
 'west144': ('이번 역은 이 열차의 마지막 역인, 오류동, 오류동역입니다. 내리실 문은 오른쪽입니다. 잊으신 물건이 없는지 살펴보시기 바랍니다. 감사합니다.', 'This stop is Oryu-dong, the last stop. The doors are on your right. Please take all your belongings with you.')
}
# Extended through services. IDs with the P prefix use separate audio keys.
for key,name,en,side,transfer in [
 ('148','부천','Bucheon','오른쪽',''),('147','소사','Sosa','오른쪽','서해선'),
 ('146','역곡','Yeokgok','오른쪽',''),('145','온수','Onsu','오른쪽','칠호선'),
 ('oryu','오류동','Oryu-dong','오른쪽',''),('yeong','영등포','Yeongdeungpo','왼쪽',''),
 ('138','신길','Singil','오른쪽','오호선'),('137','대방','Daebang','왼쪽','신림선'),
 ('136','노량진','Noryangjin','왼쪽','구호선'),('135','용산','Yongsan','왼쪽','경의중앙선'),
 ('p142','가산디지털단지','Gasan Digital Complex','오른쪽','칠호선'),
 ('p143','독산','Doksan','오른쪽',''),('p144','금천구청','Geumcheon-gu Office','오른쪽',''),
 ('southguro','구로','Guro','오른쪽','')]:
    if key in ['148','135','p144']:
        messages[key]=(f'이번 역은 이 열차의 마지막 역인, {name}, {name}역입니다. 내리실 문은 {side}입니다. 잊으신 물건이 없는지 살펴보시기 바랍니다.',f'This stop is {en}, the last stop. Please take all your belongings with you.')
    else:
        more=f' {transfer}으로 갈아타실 고객께서는 이번 역에서 내리시기 바랍니다.' if transfer else ''
        door='right' if side=='오른쪽' else 'left'
        messages[key]=(f'이번 역은 {name}, {name}역입니다. 내리실 문은 {side}입니다.'+more,f'This stop is {en}. The doors are on your {door}.')
for key,name,en,following in [('east','용산','Yongsan','소사'),('north','용산','Yongsan','독산'),
                              ('bucheon','부천','Bucheon','노량진'),('south','금천구청','Geumcheon-gu Office','노량진')]:
    messages[key]=(f'이 열차는 {name}행, 일호선 열차입니다. 다음 역은 {following}역입니다.',f'This train is bound for {en}.')

def say(words, lang, seed):
    np.random.seed(seed)
    audio, _ = tts.synthesize(words, voice_style=styles[lang], lang=lang, speed=1.06, total_steps=10)
    x = audio.reshape(-1)
    active = np.flatnonzero(abs(x) > .006)
    x = x[max(0,active[0]-int(.045*sr)):active[-1]+int(.1*sr)].copy()
    n = int(.014*sr)
    x[:n] *= np.linspace(0,1,n)
    x[-n:] *= np.linspace(1,0,n)
    return x * (.093/np.sqrt(np.mean(x*x)))

catalog_path = root/'assets/drive/speech/line-one.json'
previous = json.loads(catalog_path.read_text('utf8'))['clips'] if catalog_path.exists() else {}
clips = {}
for i,(key,(ko,en)) in enumerate(messages.items()):
    file = root / 'drive/data' / f'pa{key}.mp3'
    old = previous.get(key, {})
    if (old.get('ko'),old.get('en')) == (ko,en) and file.exists() and hashlib.sha256(file.read_bytes()).hexdigest() == old['sha256']:
        clips[key] = old
        continue
    x = say(ko, 'ko', 3100+i)
    cut = None
    if en:
        cut = round(len(x)/sr+.15,3)
        x = np.concatenate([x,np.zeros(round(.45*sr)),say(en.replace('Oryu-dong','Oh Ryu Dong').replace('Guil','Goo Eel').replace('Cheonan','Chun Ahn').replace('Sindorim','Shin Doe Reem'),'en',4100+i)])
    subprocess.run([os.getenv('FFMPEG_BINARY','ffmpeg'),'-loglevel','error','-y','-f','f32le','-ar',str(sr),
        '-ac','1','-i','pipe:0','-af','highpass=f=84,loudnorm=I=-21.5:LRA=7:TP=-3,aresample=24000',
        '-c:a','libmp3lame','-b:a','64k',str(file)],input=x.astype('<f4').tobytes(),check=True)
    clips[key] = dict(ko=ko,en=en,cut=cut,seconds=round(len(x)/sr,3),sha256=hashlib.sha256(file.read_bytes()).hexdigest())
    print(key,cut,clips[key]['seconds'],flush=True)
catalog = dict(model='Supertonic 3',voice={'ko':'F1','en':'M1'},aiGenerated=True,clips=clips)
catalog_path.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n','utf8')

