# Convertit le texte de la banque officielle (docs/banque-verifications.pdf) en JSON
import re,json,sys
t=open(sys.argv[1]).read().split('\n'); L=[]
for l in t:
    l=re.sub(r'\s+',' ',l).strip()
    if not l or 'DSR/BRPCE' in l or l=='BRPCE': continue
    L.append(l)
i=next(k for k,l in enumerate(L) if l in('VI','VE')); S=[];c=None;k=None
for l in L[i:]:
    if l in('VI','VE'): c={'type':l,'verif':[],'qser':[],'secours':[],'n':None};S.append(c);k='verif';continue
    if re.fullmatch(r'\d\d',l): c['n']=l;continue
    if l=='QSER': k='qser';continue
    if re.match(r'^1ers? secours',l): k='secours';continue
    if l=='Réponse': continue
    c[k].append(l)
def j(x): return re.sub(r'\s+',' ',' '.join(x)).replace(' - ','\n- ').strip()
def qr(x):
    s=j(x); m=re.search(r'\?',s)
    return (s[:m.end()].strip(),s[m.end():].strip()) if m else (s,'')
out=[]
for c in S:
    v=j(c['verif']); a=qr(c['qser']); b=qr(c['secours']); out.append(dict(n=c['n'],type=c['type'],verif=v,qser=a[0],qrep=a[1],sec=b[0],srep=b[1]))
print(len(out),[o['n'] for o in out if out.index(o)+1!=int(o['n'] or 0)])
json.dump(out,open('essais/banque.json','w'),ensure_ascii=False,indent=0)
for o in out: print(o['n'],o['type'],'|',o['verif'],'|Q',o['qser'],'|R',o['qrep'],'|S',o['sec'][:70],'|',o['srep'][:60].replace('\n','/'))
