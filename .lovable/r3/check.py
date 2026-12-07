import json,re,pathlib,collections
R=pathlib.Path('/dev-server');F=('titulo','leitura','atencao','acao')
rr=[]
for p in (R/'src/lib/disc/modular/drafts').rglob('*.json'):
 d=json.loads(p.read_text())
 for k,c in d['diagnostics'].items():
  for n,v in c['variants'].items():rr.append(dict(factor=d['factor'],report=d['report'],key=k,variant=n,**v))
bad=collections.Counter()
for x in rr:
 for f in F:
  t=x[f]
  if re.search(r'%|por\s+cento',t,re.I):bad['percentuais']+=1
  if re.search(r'(?<!\w)[DISC](?!\w)',t):bad['letras']+=1
  if re.search(r'\b(empate\w*|iguais)\b',t,re.I):bad['empate/iguais']+=1
print('textos',len(rr),'problemas',dict(bad))
for fac in 'DISC':
 for lib in ['premium','technical']:
  c=collections.Counter();ts=collections.Counter()
  for x in rr:
   if x['factor']==fac and x['report']==lib:
    ts[x['titulo']]+=1
    for f in F:
     w=x[f].lower().replace('em 30 dias','').split();c.update(' '.join(w[i:i+6]) for i in range(len(w)-5))
  print(fac,lib,'trechos>3:',sum(v>3 for v in c.values()),'titulos repetidos:',sum(v>1 for v in ts.values()))
print('pesos proximos:',sum(bool(re.search(r'pesos? próximos?',x['leitura'],re.I)) for x in rr))
md=(R/'src/lib/disc/modular/drafts/D/approved-v1-v2-samples.md').read_text()
secs=re.split(r'### \d+\. Dominância em ',md)[1:];keys=['1-6','1-8','2-5','2-7','3-3','3-5','4-1','4-2'];n=0;diff=0
for key,sec in zip(keys,secs):
 for m in re.finditer(r'#### (Premium|Técnico) — variação ([12])\n(.*?)(?=\n#### |\n---|\Z)',sec,re.S):
  lib='premium' if m[1]=='Premium' else 'technical';b=m[3]
  old={'titulo':re.search(r'\*\*Título: (.*?)\*\*',b)[1]}
  for f,l in [('leitura','Leitura'),('atencao','Ponto de atenção'),('acao','Ação')]:old[f]=re.search(r'\*\*'+l+r':\*\* (.*?)(?=\n\n|\Z)',b,re.S)[1].strip()
  cur=next(x for x in rr if x['factor']=='D' and x['report']==lib and x['key']==key and x['variant']==m[2]);n+=1
  diff+=sum(old[f]!=cur[f] for f in F)
print('amostras',n,'diferencas',diff)
