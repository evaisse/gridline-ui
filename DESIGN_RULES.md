# Gridline — règles de dessin pour agents

Ce document traduit le style de Gridline en règles vérifiables. Il s'appuie sur
[`src/tokens/tokens.css`](src/tokens/tokens.css), [`src/tokens/base.css`](src/tokens/base.css),
[`src/tokens/overlay.css`](src/tokens/overlay.css) et les CSS des composants. En cas de doute, le
code fait foi.

## 0. L'idée en une phrase

**L'interface est un tableau technique imprimé** : une feuille de papier, une seule encre, une seule
teinte, et une grille de filets de 1px qui découpe l'espace. La structure vient des **filets**,
pas des **ombres** ni des **espacements**. On dessine un plan d'architecte, pas une pile de cartes.

Métaphores à garder en tête : relevé d'instrument, tableur, fiche technique, plan coté.

---

## 1. Le principe gridline (le cœur)

### 1.1 Le filet unique
- Toute ligne fait **1px**. Jamais 2px, jamais 0.5px.
- Deux intensités seulement, toutes deux dérivées de la teinte :
  | Token | Valeur | Usage |
  |---|---|---|
  | `--gl-rule` | teinte à 14 % | filets **internes** : entre lignes, entre cellules, sous un en-tête |
  | `--gl-rule-strong` | teinte à 32 % | filets **de cadre** : contour d'un bloc, séparation de régions de page, contrôles |
- Règle de choix : *faible à l'intérieur, fort au périmètre.* Un bloc a un contour fort ; ce qui
  le subdivise est faible.

### 1.2 Bordures partagées (pas d'écart, pas de double trait)
- Les cellules **se touchent**. Un seul filet sépare deux voisins.
- On ne sépare jamais deux blocs par un `gap` blanc + deux bordures. On les colle et un filet les
  sépare.
- Technique de référence ([`Grid.css`](src/atoms/layout/Grid.css)) : conteneur `gap: 1px`, chaque
  cellule trace son filet droit et bas en `box-shadow` dans l'écart ; le conteneur `overflow: hidden`
  rogne les traits en trop sur les bords.
- Dans une liste : `border-bottom` sur chaque item, retiré sur `:last-child`.
- Dans une barre d'onglets / groupe de boutons : `border-right` sur chaque item, retiré sur le dernier.
- Quand un bloc en suit un autre verticalement, le second fait `border-top: 0`
  (ex. `.gl-tabs__panel`, `.gl-data-table__footer`).

### 1.3 Le cadre de page
- La page est un `Frame` : une colonne de `max-width: 1280px` bornée par **deux filets verticaux
  continus** (`border-inline` fort). Toutes les sections pendent entre ces deux rails.
- Les `Section` s'empilent **sans marge** : un `border-bottom` fort les sépare.
- Les shells d'application (sidebar / main / aside) sont des **colonnes de grille séparées par un
  filet fort**, pas des panneaux flottants. Largeurs typiques : nav 220–280px, aside 220–300px.

### 1.4 Anatomie standard d'un bloc
Tout bloc (Card, Dialog, Chart, Table…) suit la même coupe :

```
┌──────────────────────────────┐  ← contour --gl-rule-strong, fond paper
│ EN-TÊTE  (surface-1)          │  padding 12px 16px
├──────────────────────────────┤  ← --gl-rule
│ barre d'outils (surface-1)    │  optionnelle, padding 8px 12px
├──────────────────────────────┤  ← --gl-rule
│ contenu (paper)               │  padding 16px
├──────────────────────────────┤  ← --gl-rule
│ pied (surface-1)              │  padding 12px 16px
└──────────────────────────────┘
```
En-tête et pied sont légèrement teintés ; le corps reste papier.

---

## 2. Couleur

### 2.1 Une encre, une teinte, un papier
| Rôle | Token |
|---|---|
| Fond | `--gl-paper` (blanc / `#0f1113` en sombre) |
| Texte principal / secondaire / tertiaire | `--gl-ink`, `--gl-ink-2` (66 %), `--gl-ink-3` (44 %) |
| Teinte de marque (triplet RGB) | `--gl-tint` (`28 52 84`, bleu ardoise) |
| Surfaces | `--gl-surface-1/2/3` = teinte à 4 / 8 / 14 % |

- **Pas d'échelle de gris séparée.** Toute surface, tout filet est la teinte à une opacité.
  Changer `--gl-tint` re-thème tout.
- Usage des surfaces : `surface-1` = en-têtes, pieds, barres latérales, zone de tracé ;
  `surface-2` = survol ; `surface-3` = appui (`:active`), ligne sélectionnée dans une table.
- Thème sombre via `:root[data-theme='dark']` : mêmes rôles, valeurs inversées.

### 2.2 L'inversion sélectionne
- L'état « sélectionné / actif / coché / mis en avant au clavier » est une **inversion pleine** :
  fond `--gl-invert-bg` (teinte pleine), texte `--gl-invert-fg`.
- Concerne : onglet actif, item de menu survolé, case cochée, bouton `solid`, cellule `invert`.
- Interdit : glow, halo coloré, soulignement épais, bordure d'accent pour marquer la sélection.

### 2.3 La couleur saturée est une donnée
- Une couleur vive n'apparaît **que si elle encode une valeur** : statut, variation, série d'un
  graphique, rang.
- Tons sémantiques (triplets RGB) : `--gl-pos`, `--gl-neg`, `--gl-warn`, `--gl-info`, appliqués via
  la classe `.gl-tone--*` qui définit `--gl-tone`. Le composant lit `rgb(var(--gl-tone) / α)`.
- Dosages observés : fond 6–8 %, bordure 30 %, marque pleine 100 %. Le **texte reste à l'encre**
  (un Tag `neg` a du texte noir, une bordure et un point rouges).
- Séries de graphiques : `--gl-data-1` … `--gl-data-8`, assignées dans l'ordre (`seriesColor()`).
- Le chrome (boutons, nav, cadres) n'est **jamais** coloré.
- Aucune couleur codée en dur dans un composant (règle ESLint).

---

## 3. Forme

- **Plat.** Pas d'ombre portée, pas de dégradé décoratif, pas de flou.
- **Rayon ≤ 2px** (`--gl-radius`). Seuls les marqueurs de radio sont ronds.
- Les **marques sont carrées** : point de statut 8×8, point de Tag 6×6, pastille de légende 8×8,
  point de nuage en carré 8×8. Pas de pastilles rondes.
- Les **overlays** (popover, menu, dialog) restent plats : papier + filet fort. Pour se détacher
  du fond, `.gl-pop` ajoute un liseré `outline: 4px` en `surface-2` — un passe-partout, pas une
  ombre. Le backdrop est la teinte à 28 %.
- Les tiroirs (sheet gauche/droite/haut/bas) perdent la bordure du côté collé au bord de l'écran.

### Textures (cellules vides ou décoratives uniquement)
- `.gl-dots` : trame de points 1px tous les 8px.
- `.gl-hatch` : hachures à −45°, 1px tous les 6px.
- `Ruler` : graduations 1px tous les 4px. Esprit « instrument ».

---

## 4. Typographie : trois voix, trois emplois

| Voix | Police | Emploi | Style |
|---|---|---|---|
| **Titre** | Source Serif 4 (`--gl-font-display`) | titres, grands chiffres d'affichage | poids 400, `letter-spacing: -0.01em`, `text-wrap: balance` |
| **Lecture** | Inter (`--gl-font-body`) | texte courant, cellules, champs | 13px, line-height 1.5 |
| **Métadonnée** | JetBrains Mono (`--gl-font-mono`) | labels, en-têtes de colonnes, boutons, tags, légendes, raccourcis, chiffres | **MAJUSCULES**, 10–11px, `letter-spacing: 0.02–0.03em` |

- Échelle : 10 / 11 / 13 / 16 / (19) / 24 / 36px. Rien d'autre.
- Les titres ne sont **jamais gras** : la hiérarchie vient de la taille et de la serif.
- Les **boutons parlent en mono majuscule**, comme une étiquette de machine.
- Chiffres : `font-variant-numeric: tabular-nums`, alignés à droite en table (`.gl-table__num`).
  Unité plus petite et en `ink-3` (`Numeric`).
- Un label numéroté s'écrit `01 · TITRE` (zéro de tête, point médian).

---

## 5. Rythme

| Mesure | Valeur |
|---|---|
| Ligne (row, input, onglet) | **40px** (`--gl-row`) |
| Contrôle (bouton, en-tête de table, item de menu) | **32px** (`--gl-row-sm`) |
| Petit contrôle / tag | 24px / 20px |
| Espacements | multiples de 4 : 4, 8, 12, 16, 24, 40, 64 (`--gl-space-1…7`) |

- Les hauteurs sont **fixes**, le texte se centre verticalement. On ne laisse pas le contenu
  dicter la hauteur d'une ligne.
- Padding horizontal typique : 12px (contrôles), 16px (cellules, blocs), 24px (onglets, sections).

---

## 6. États d'interaction

| État | Rendu |
|---|---|
| Repos | papier, filet fort |
| Survol | `surface-2` (ou `surface-1` pour une ligne de table) |
| Appui | `surface-3` |
| Sélectionné / actif | inversion pleine (`invert-bg` / `invert-fg`) |
| Focus clavier | `outline: 1px solid var(--gl-ink)` + `outline-offset: -1px` (le contour se dessine **dedans**) |
| Désactivé | texte `ink-3`, fond `surface-1`, filet faible ; pas d'opacité globale sur les boutons |
| Chargement | `Skeleton` : bloc `surface-1` + filet faible, pulsation d'opacité |

- Mouvement : 100–200ms, `ease-out`, translations de 2px max. Toujours couper sous
  `prefers-reduced-motion`.

---

## 7. Graphiques

- Toujours dans un `ChartFrame` (anatomie du §1.4). La **zone de tracé est en `surface-1`**.
- Quadrillage : `--gl-rule-strong` en pointillés `1 4`. Curseur : 1px `ink`.
- Lignes de série : 1.5px ; points 2–3.5px de rayon sans contour.
- Aires : remplissage à 14 % (35 % si empilées).
- Barres / parts empilées : séparées par un filet **papier** de 1px (la bordure partagée appliquée
  aux données).
- Légende et tooltip en mono majuscule ; tooltip = mini-table (en-tête `surface-1`, lignes séparées
  par `--gl-rule`).

---

## 8. Icônes

- Boîte 16×16, trait **1.25px**, extrémités **carrées** (`strokeLinecap="square"`), pas de
  remplissage, `currentColor`. Formes géométriques simples (voir
  [`icons.tsx`](src/tokens/icons.tsx)).

---

## 9. Checklist pour un agent qui dessine un écran

1. Poser un `Frame` (ou un shell en grille) : les régions sont séparées par des filets forts.
2. Découper en blocs collés ; vérifier qu'aucun bord n'est doublé et qu'aucun `gap` blanc ne
   remplace un filet.
3. Pour chaque bloc : contour fort, en-tête/pied en `surface-1`, corps papier, séparations internes
   faibles.
4. Titres en serif, texte en sans, tout ce qui est étiquette/chiffre/bouton en mono majuscule.
5. Hauteurs 40 / 32px, espacements multiples de 4.
6. Sélection = inversion. Survol = surface.
7. Couleur vive uniquement sur une donnée ; le texte reste noir.
8. Aucune ombre, aucun dégradé, rayon ≤ 2px, marques carrées.
9. Utiliser les tokens `--gl-*`, jamais de valeur codée en dur.

### Anti-patterns (rejeter)
- Cartes flottantes avec ombre et marge entre elles.
- Bouton primaire coloré en bleu/vert vif « call-to-action ».
- Badge rond à fond plein saturé avec texte blanc.
- Titre en sans gras 600–700.
- Gris neutres (`#f5f5f5`, `#e5e7eb`) au lieu de la teinte en opacité.
- Bordure de 2px pour « insister ».
- Séparation par espace blanc seul entre deux zones de données.

---

## 10. Écarts constatés dans le code

Le code contient quelques exceptions aux huit règles. À arbitrer :

| Où | Écart | Règle touchée |
|---|---|---|
| Spreadsheet, TreeTable, Sources, Citation, ModelSelector, ImageCropper | focus en `outline: 2px` | « Never 2px » |
| `.gl-radio__mark` | `border-radius: 50%` | rayon ≤ 2px |
| `.gl-dialog--bottom::before` | poignée de 3px | filet unique |
| Tooltip de graphique (marqueurs `line`/`dashed`) | traits de 2px | filet unique |

Recommandation : soit aligner ces cas sur 1px, soit inscrire l'exception dans les règles
(« le focus d'une cellule de grille dense est 2px pour rester visible sur l'inversion »).
