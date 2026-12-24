// code | famille | signification | leurres pris dans la même famille
export const FAM={danger:'Danger',priorite:'Intersection et priorité',interdit:'Interdiction',oblig:'Obligation',zone:'Zones',indic:'Indication',direction:'Services et direction',temp:'Temporaire et balises'};
export const PAN=`A1a|danger|Virage à droite
A1b|danger|Virage à gauche
A1c|danger|Succession de virages, le premier à droite
A1d|danger|Succession de virages, le premier à gauche
A2a|danger|Cassis ou dos-d’âne
A2b|danger|Ralentisseur
A3|danger|Chaussée rétrécie
A3a|danger|Chaussée rétrécie par la droite
A3b|danger|Chaussée rétrécie par la gauche
A4|danger|Chaussée particulièrement glissante
A6|danger|Pont mobile
A7|danger|Passage à niveau avec barrières
A8|danger|Passage à niveau sans barrières
A9|danger|Traversée de voies de tramway
A13a|danger|Endroit fréquenté par les enfants
A13b|danger|Passage pour piétons
A14|danger|Autres dangers
A15a1|danger|Passage d’animaux domestiques
A15b|danger|Passage d’animaux sauvages
A15c|danger|Passage de cavaliers
A16|danger|Descente dangereuse
A17|danger|Annonce de feux tricolores
A18|danger|Circulation dans les deux sens
A19|danger|Risque de chute de pierres
A20|danger|Débouché sur un quai ou une berge
A21|danger|Débouché de cyclistes
A23|danger|Traversée d’une aire de danger aérien
A24|danger|Vent latéral
AB1|priorite|Intersection où la priorité à droite s’applique
AB2|priorite|Je suis prioritaire à la prochaine intersection seulement
AB3a|priorite|Cédez le passage
AB4|priorite|Arrêt obligatoire, puis céder le passage
AB5|priorite|Annonce d’un stop
AB6|priorite|Route prioritaire
AB7|priorite|Fin de route prioritaire
AB25|priorite|Annonce d’un carrefour à sens giratoire
B0|interdit|Circulation interdite à tout véhicule dans les deux sens
B1|interdit|Sens interdit
B2a|interdit|Interdiction de tourner à gauche
B2b|interdit|Interdiction de tourner à droite
B2c|interdit|Interdiction de faire demi-tour
B3|interdit|Interdiction de dépasser (sauf deux-roues sans side-car)
B3a|interdit|Interdiction de dépasser pour les poids lourds
B4|interdit|Arrêt au poste de douane
B5a|interdit|Arrêt au poste de gendarmerie
B6a1|interdit|Stationnement interdit
B6d|interdit|Arrêt et stationnement interdits
B6b1|zone|Entrée d’une zone à stationnement interdit
B7a|interdit|Accès interdit aux véhicules à moteur, sauf cyclomoteurs
B7b|interdit|Accès interdit à tous les véhicules à moteur
B8|interdit|Accès interdit aux véhicules de transport de marchandises
B9a|interdit|Accès interdit aux piétons
B9b|interdit|Accès interdit aux cycles
B9i|interdit|Accès interdit aux véhicules tractant une caravane ou une grosse remorque
B10a|interdit|Accès interdit aux véhicules trop longs
B11|interdit|Accès interdit aux véhicules trop larges
B12|interdit|Accès interdit aux véhicules trop hauts
B13|interdit|Accès interdit aux véhicules trop lourds
B14_50|interdit|Limitation de vitesse à 50 km/h
B14_80|interdit|Limitation de vitesse à 80 km/h
B15|priorite|Je cède le passage à la circulation venant en sens inverse
B16|interdit|Avertisseurs sonores interdits
B17|interdit|Distance minimale à respecter entre deux véhicules
B18a|interdit|Accès interdit aux véhicules transportant des marchandises explosives
B21-1|oblig|Obligation de tourner à droite avant le panneau
B21a1|oblig|Contournement obligatoire par la droite
B21b|oblig|Direction obligatoire : tout droit
B21c1|oblig|Direction obligatoire à la prochaine intersection : à droite
B22a|oblig|Piste ou bande obligatoire pour les cycles
B22b|oblig|Chemin obligatoire pour les piétons
B22c|oblig|Chemin obligatoire pour les cavaliers
B25_30|oblig|Vitesse minimale obligatoire
B26|oblig|Chaînes à neige obligatoires
B27a|oblig|Voie réservée aux bus
B30_30|zone|Entrée d’une zone 30
B31|zone|Fin de toutes les interdictions
B33_50|zone|Fin de limitation de vitesse
B34|zone|Fin d’interdiction de dépasser
B35|zone|Fin d’interdiction des avertisseurs sonores
B39|zone|Fin d’interdiction indiquée sur le panneau
B40|zone|Fin de piste ou bande obligatoire pour les cycles
B51_30|zone|Fin de zone 30
B52|zone|Entrée d’une zone de rencontre (20 km/h, piétons prioritaires)
B54|zone|Entrée d’une aire piétonne
C1a|indic|Lieu aménagé pour le stationnement
C1b|indic|Stationnement gratuit à durée limitée, avec disque
C1c|indic|Stationnement payant
C3|indic|Risque d’incendie : attention au feu
C5|indic|Station de taxis
C6|indic|Arrêt d’autobus
C8|indic|Emplacement d’arrêt d’urgence
C12|indic|Circulation à sens unique
C13a|indic|Impasse
C13b|indic|Présignalisation d’une impasse
C14|indic|Présignalisation de la praticabilité d’une route de montagne
C18|priorite|J’ai la priorité sur la circulation venant en sens inverse
C20a|indic|Passage pour piétons
C20c|indic|Traversée de tramway
C24a|indic|Conditions particulières de circulation par voie
C27|indic|Surélévation de chaussée
C107|indic|Route à accès réglementé
C108|indic|Fin de route à accès réglementé
C113|indic|Piste ou bande cyclable conseillée
C207|indic|Début d’autoroute
C208|indic|Fin d’autoroute
CE1|direction|Poste de secours
CE2a|direction|Poste d’appel d’urgence
CE15a|direction|Station-service ouverte 7 jours sur 7, 24 h sur 24
J4|temp|Balise de virage
J5|temp|Balise de tête d’îlot : passer à droite`.split('\n').map(l=>{const[c,f,t]=l.split('|');return{c,f,t}});
