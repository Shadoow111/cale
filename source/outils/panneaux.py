# Télécharge les panneaux depuis Wikimedia Commons avec auteur et licence
import json,sys,urllib.request,urllib.parse,time,re,os
C="""A1a A1b A1c A1d A2a A2b A3 A3a A3b A4 A6 A7 A8 A9 A13a A13b A14 A15a1 A15b A15c A16 A17 A18 A19 A20 A21 A23 A24 AB1 AB2 AB3a AB4 AB5 AB6 AB7 AB25
B0 B1 B2a B2b B2c B3 B3a B4 B5a B6a1 B6d B6b1 B7a B7b B8 B9a B9b B9i B10a B11 B12 B13 B14_(50) B14_(80) B15 B16 B17 B18a B21-1 B21a1 B21b B21c1 B22a B22b B22c B25_(30) B26 B27a B30_(30) B31 B33_(50) B34 B35 B39 B40 B51_(30) B52 B54
C1a C1b C1c C3 C5 C6 C8 C12 C13a C13b C14 C18 C20a C20c C24a C27 C107 C108 C113 C207 C208 CE1 CE2a CE15a
J4 J5""".split()
def api(p):
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(p,format='json')); return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'road-sign-study/1.0'}),timeout=25))
res={}
def lot(noms):
    d=api(dict(action='query',titles='|'.join('File:'+n for n in noms),prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth='330',redirects=1)); q=d['query']; al={}
    for k in('normalized','redirects'):
        for r in q.get(k,[]): al[r['from']]=r['to']
    P={p['title']:p for p in q['pages'].values()}
    for n in noms:
        t='File:'+n
        for _ in range(3): t=al.get(t,t)
        p=P.get(t)
        if p and 'imageinfo' in p: yield n,p['imageinfo'][0]
def lots(L):
    for i in range(0,len(L),40): yield L[i:i+40]
for motif in ('France road sign {}.svg','France road sign {} (old).svg','France road sign {}1.svg'):
    m=[c for c in C if c not in res]
    for l in lots(m):
        time.sleep(4)
        N={motif.format(c):c for c in l}
        for n,i in lot(list(N)): res[N[n]]=i
print('manquants',[c for c in C if c not in res])
cr={}
for c,i in res.items():
    e=i['extmetadata']; g=lambda k:re.sub('<[^>]+>','',e.get(k,{}).get('value','')).strip()
    cr[c]=dict(auteur=re.sub(r'\s+',' ',g('Artist'))[:60],licence=g('LicenseShortName'),taille=i['size'],url=i['url'],mini=i.get('thumburl'),page=i['descriptionurl'])
json.dump(cr,open('essais/pan/credits.json','w'),ensure_ascii=False,indent=0)
import collections; print(collections.Counter(v['licence'] for v in cr.values()),collections.Counter(v['auteur'] for v in cr.values()).most_common(8),sum(v['taille'] for v in cr.values()))
print(sorted(((v['taille'],k) for k,v in cr.items()),reverse=True)[:12])

os.makedirs('app/img/pan',exist_ok=True)
for c,i in cr.items():
    f='app/img/pan/'+re.sub(r'[()]','',c)+'.svg'
    if os.path.exists(f): continue
    for essai in range(4):
        try:
            open(f,'wb').write(urllib.request.urlopen(urllib.request.Request(i['url'],headers={'User-Agent':'road-sign-study/1.0'}),timeout=25).read()); break
        except Exception as e: time.sleep(6*(essai+1))
    time.sleep(.35)
print(len(os.listdir('app/img/pan')),'fichiers')
