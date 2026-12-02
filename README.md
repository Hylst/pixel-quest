# Pixel Quest

Gérard, 62 ans, retraité et nostalgique, se retrouve piégé dans ses jeux
préférés. Six mondes inspirés des classiques du jeu vidéo, six mini-jeux, une
aventure narrative à lire et à jouer dans le navigateur.

## Commandes

```bash
npm install --legacy-peer-deps
npm run dev
npm run build
```

Le build statique est écrit dans `out/` (`output: "export"`, `basePath`
`/pixel-quest`). Il est servi sur https://games.hylst.fr/pixel-quest/.

## Notes de conversion

L'extraction d'origine chargeait le contenu narratif par une route API Next.
Pour l'export statique, les textes sont servis depuis `public/content/` en
`.txt` (les `.md` sont bloqués par Nginx) et lus directement par le jeu. Les
polices Press Start 2P et VT323 sont auto-hébergées dans `app/fonts/`.
Vercel Analytics a été retiré, les images ont été converties en WebP et les
visuels de chapitre manquants ont été générés depuis les illustrations
d'origine.

Aucun appel réseau au runtime, aucune clé d'API. La progression reste dans le
navigateur (`localStorage`).

## Comportement actuel

- Sauvegarde locale versionnée (schéma 2). Au chargement, les chapitres
  déverrouillés sont ramenés à une suite continue, l'inventaire et les succès
  sont filtrés, les statistiques bornées. Une sauvegarde future ou illisible est
  ignorée sans bloquer le jeu, puis réécrite proprement.
- Le chapitre en cours est mémorisé. Après un rechargement, le menu propose
  « Reprendre la partie » et rouvre le chapitre depuis son début.
- Progression du menu alignée sur les chapitres réellement terminés (0/6 au
  départ, plus de 1/6 artificiel).
- La couche de grille du chapitre ne bloque plus les boutons des six mini-jeux.
- Un bouton « Passer le prologue » et un bouton « Passer l'épilogue » évitent
  tout blocage si un contenu narratif ne se charge pas.
- Compteur d'objets du point-and-click sans doublons, cibles tactiles d'au moins
  44 px, visuel de chapitre adapté aux écrans de 320 px.
- Crédits visibles dans le menu et l'épilogue : Geoffroy Streit (Hylst),
  assistance IA, graphismes générés par IA.
- Réinitialisation de la progression depuis le menu, avec confirmation.

## Licence

AGPL-3.0-or-later. Voir `LICENSE`.
