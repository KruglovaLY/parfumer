"""Compare website rankings with scikit-learn for every fragrance. Requires node."""
from pathlib import Path
import sys, subprocess, json
sys.path.insert(0, str(Path("python").resolve()))
from match import load
d,m=load()
js=Path("dist/app.js").read_text()
test=Path('dist/catalog.js').read_text()+js[js.index('function similarity'):js.index('function recommend')]+"""
for(const budget of [false,true])for(const a of data){
 if(budget&&!a.price_rub)continue;
 const top=data.filter(b=>a!==b&&(!budget||(b.price_rub&&b.price_rub<a.price_rub&&b.price_rub/b.ml<a.price_rub/a.ml))).map(b=>similarity(a,b)).filter(s=>s>=.01).sort((x,y)=>y-x).slice(0,5);
 console.log(JSON.stringify([a.id,budget,top]))
}
"""
from numpy import allclose
ids=dict(zip(d.id,d.index))
lines=subprocess.check_output(['node'],input=test,text=True).splitlines()
matrix=(m@m.T).toarray()
for line in lines:
    uid,budget,scores=json.loads(line)
    i=ids[uid]
    vals=matrix[i].copy()
    vals[i]=0
    if budget:
        vals=vals[(d.price_rub<d.price_rub[i])&(d.rub_ml<d.rub_ml[i])]
    ref=sorted(vals[vals>=.01],reverse=True)[:5]
    assert len(ref)==len(scores) and allclose(ref,scores,atol=1e-10,rtol=0),uid
print(len(lines),'checks passed')
