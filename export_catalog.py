"""Run from the website root with the Python version alongside in python/."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path('python').resolve()))
from boutique import MOODS, mood_scores, translated, FAMILIES,TRAITS,photo
from match import load, parts
import pandas as pd
d,m=load()
moods={k:mood_scores(d,k) for k in MOODS}
records=[]
for i,r in d.iterrows():
    rec={k:r[k] if pd.notna(r[k]) else None for k in ['id','house','name','price_rub','ml','rating','reviews','secondary_category','rating_avg','vote_count','longevity_avg','longevity_votes','url','fragrantica_url','pyramid_source']}
    rec.update(family=FAMILIES[r.family],traits=[TRAITS[t] for t in parts(r.character)],pic=photo(r.fragrantica_url),conc=r.concentration.replace('-',' ').title(),v=dict(zip(m[i].indices.tolist(),m[i].data.tolist())),moods=[(int(f.at[i,'score']),f.at[i,'reason']) if i in f.index else (0,'') for f in moods.values()])
    for k in ['notes','top_notes','heart_notes','base_notes']:rec[k]=translated(r[k])
    records.append(rec)
Path('dist/catalog.js').write_text('const data='+json.dumps(records,ensure_ascii=False,allow_nan=False,separators=(',',':'))+';\nconst moods='+json.dumps([[k,v[0]] for k,v in MOODS.items()],ensure_ascii=False)+';\n')
