import sys; sys.path.insert(0,'modele')
from habitacle import *
import exterieur
reset(); R=noeud('voiture')
# on garde les découpes pour les garnissages
cap={}
_d=exterieur.decoupe; _c=exterieur.decoupe_champ
def dec(S,P,*a,**k): r=_d(S,P,*a,**k); cap['B' if 'hayon' in dict(P) else 'H']=r; return r
def dch(C,poly,*a,**k): r=_c(C,poly,*a,**k); cap.setdefault('toit',r); return r
exterieur.decoupe=dec; exterieur.decoupe_champ=dch
X,N,B,H,pt,F_,S_,R_=construire_ext(R)
I=noeud('interieur',R)
planche(I);console(I);volant(I);pedales(I)
for n,x,s in (('siege_conducteur',XC,-1),('siege_passager',-XC,1)): siege(n,I,(x,-.02,.545),s); ceinture('conducteur' if x<0 else 'passager',I,x,(x,0,0))
arriere(I); portes_int(N,B,H,pt,S_)
# garnitures de porte
for a,cle in (('av','pav'),('ar','par')):
    for s in 'dg':
        o=panneau('garniture_'+a,cap['B']['porte_'+a],'plastique_grain',None,sens=-1,deport=.085); 
        if s=='g': q=miroir(o);bpy.data.objects.remove(o);o=q
        o.name=f'garniture_{a}_{s}'; o.parent=N[cle+'_'+s]; o.data.transform(monde(o.parent).inverted())
habillage(I,X,cap['B'],cap['H'],None,cap['toit'],N,B,H,S_); moteur(R)
exec(open('modele/export.py').read())
