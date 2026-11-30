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

## Licence

AGPL-3.0-or-later. Voir `LICENSE`.
