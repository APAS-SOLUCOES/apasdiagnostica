import json,pathlib,collections
R=pathlib.Path('/dev-server/src/lib/disc/modular/drafts');F=('titulo','leitura','atencao','acao')
prot={(l,k,v) for l in ['technical','premium'] for k in ['1-6','1-8','2-5','2-7','3-3','3-5','4-1','4-2'] for v in '12'}
rr=[]
for p in R.rglob('*.json'):
 d=json.loads(p.read_text())
 for k,c in d['diagnostics'].items():
  for n,v in c['variants'].items():
   for f in F: rr.append((d['factor'],d['report'],k,n,f,v[f],p.name))
out=[]
for fac,lib in [('D','technical'),('S','technical'),('S','premium'),('C','premium')]:
 c=collections.Counter()
 sub=[r for r in rr if r[0]==fac and r[1]==lib]
 for r in sub:
  w=r[5].lower().replace('em 30 dias','').split();c.update(' '.join(w[i:i+6]) for i in range(len(w)-5))
 bad={g for g,v in c.items() if v>3}
 hit=[]
 for r in sub:
  w=r[5].lower().replace('em 30 dias','').split();gs={' '.join(w[i:i+6]) for i in range(len(w)-5)}&bad
  if gs: hit.append(dict(factor=fac,report=lib,key=r[2],variant=r[3],field=r[4],file=r[6],protected=(lib,r[2],r[3]) in prot and fac=='D',text=r[5],grams=sorted(gs)[:3]))
 print(fac,lib,len(bad),'campos',len(hit),'prot',sum(h['protected'] for h in hit), collections.Counter(h['field'] for h in hit))
 out+=hit
json.dump(out,open('targets.json','w'),ensure_ascii=False,indent=1)
