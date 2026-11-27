# Règles à vérifier

Checklist rédigée à partir des idées du livre *Refactoring UI* (Adam Wathan et Steve Schoger) et des critères de base des WCAG (normes d'accessibilité du web). Chaque règle a un identifiant à citer dans le rapport.

Pour chaque règle : **ce qu'on vérifie**, puis *comment le voir*.

## S · Système (valeurs définies à l'avance)

- **S1 · Couleurs du système.** Toutes les couleurs viennent des tokens `@theme` de `index.css`, pas des couleurs Tailwind par défaut (`sky-500`, `gray-400`…) ni de codes hex en dur. *Chercher `#`, `rgb(`, `hsl(` et les noms de couleurs Tailwind dans les classes.*
- **S2 · Tailles et espacements de l'échelle.** Marges, paddings, tailles de police et largeurs viennent de l'échelle Tailwind (`p-4`, `text-sm`…). Les valeurs arbitraires (`mt-[18px]`, `text-[13px]`) sont l'exception et doivent être justifiées (exemple : `h-[46px]` des boutons, décidé avec la maquette). *Chercher `-[` dans les classes.*
- **S3 · Peu de valeurs différentes.** Une page utilise peu de tailles de police (4 ou 5), deux graisses principales (normale et gras) et quelques ombres et rayons, toujours les mêmes. *Lister les valeurs utilisées.*

## H · Hiérarchie

- **H1 · Une chose domine.** Au premier coup d'œil, on sait ce qui est le plus important. Le reste s'efface. *Plisser les yeux devant la capture : un seul élément doit ressortir par zone.*
- **H2 · Pas que la taille.** La hiérarchie du texte utilise aussi la graisse et la couleur : texte principal foncé, secondaire en gris, tertiaire en gris plus clair. Pas de texte minuscule pour dire « secondaire ».
- **H3 · Pas de graisse trop fine.** Pas de graisse inférieure à 400 pour du texte d'interface (seulement pour de très grands titres).
- **H4 · Pas de gris sur fond coloré.** Sur un fond coloré, le texte secondaire prend une nuance de la même teinte que le fond, pas un gris ni un blanc transparent.
- **H5 · Atténuer pour faire ressortir.** Si un élément actif ne ressort pas (lien de menu, onglet), on atténue ses voisins plutôt que de le grossir.
- **H6 · Libellés utiles seulement.** Les données affichées évitent le format « Libellé : valeur » quand le format ou le contexte suffisent (« 3 chambres » plutôt que « Chambres : 3 »). Les libellés gardés sont discrets. *Ne s'applique pas aux champs de formulaire, qui gardent leur libellé (voir A4).*
- **H7 · Titre ≠ taille de balise.** La balise (`h1`, `h2`) est choisie pour le sens, la taille pour la hiérarchie visuelle. Un titre de section peut être petit si le contenu est l'essentiel.
- **H8 · Poids et contraste équilibrés.** Une icône pleine à côté d'un texte est adoucie (couleur plus claire). Une bordure trop discrète peut être épaissie plutôt que foncée.
- **H9 · Pyramide des actions.** Une seule action principale par zone (fond plein), des secondaires (contour ou fond léger), des tertiaires (style lien). Une action destructrice qui n'est pas l'action principale reste discrète, et devient rouge et pleine dans la confirmation.

## E · Espacement et mise en page

- **E1 · De l'air.** Les éléments ont assez d'espace pour respirer. Une page dense doit l'être par choix.
- **E2 · Plus d'espace autour d'un groupe qu'à l'intérieur.** Un libellé est plus proche de son champ que du champ précédent ; un titre est plus proche du texte qu'il introduit que du bloc d'avant. *Comparer les écarts mesurés.*
- **E3 · Pas besoin de remplir l'écran.** Les blocs prennent la largeur dont ils ont besoin (`max-w-…`) plutôt que toute la largeur.
- **E4 · Largeur fixe quand c'est logique.** Un élément qui ne doit pas grandir avec l'écran (barre latérale, carte de formulaire) a une largeur fixe ou une `max-width`, pas un pourcentage.
- **E5 · Adapté au téléphone.** À 390 px : pas de défilement horizontal, textes lisibles, titres réduits plus fortement que le texte courant, zones cliquables assez grandes.

## T · Texte

- **T1 · Longueur de ligne.** Les paragraphes font 45 à 75 caractères par ligne (environ `max-w-prose`). *Compter sur la capture.*
- **T2 · Interligne adapté.** Texte courant : interligne généreux (environ 1,5 à 1,7). Grands titres : interligne serré (1 à 1,25).
- **T3 · Ligne de base.** Deux textes de tailles différentes sur une même ligne sont alignés sur leur ligne de base (`items-baseline`), pas centrés.
- **T4 · Alignement.** Le texte est aligné à gauche. Le centrage est réservé aux textes courts (2 ou 3 lignes au plus).
- **T5 · Majuscules espacées.** Un texte TOUT EN MAJUSCULES a un espacement des lettres un peu augmenté (`tracking-wide`).
- **T6 · Nombres alignés à droite** dans les tableaux et les colonnes de chiffres.
- **T7 · Liens.** Un lien dans un paragraphe se voit. Dans une interface où beaucoup de choses sont cliquables, les liens secondaires restent discrets (graisse ou couleur plus foncée, soulignement au survol).

## C · Couleur

- **C1 · Contraste suffisant (WCAG).** Texte normal : au moins **4,5:1**. Grand texte (24 px et plus, ou 18,7 px et plus en gras) et éléments d'interface (bordure de champ, icône seule) : au moins **3:1**. *Calculer avec les couleurs lues dans le navigateur.*
- **C2 · Pas seulement la couleur.** Une information n'est jamais transmise uniquement par la couleur : un statut a aussi un libellé, une hausse ou une baisse a aussi une flèche ou un signe.
- **C3 · Fond clair plutôt que fond criard.** Pour un badge ou une alerte, du texte coloré foncé sur un fond coloré clair attire moins l'œil qu'un texte blanc sur un fond coloré foncé.
- **C4 · Couleurs vives, gris cohérents.** Les nuances très claires ou très foncées ne paraissent pas délavées. Les gris ont tous la même « température » (tous un peu chauds ou tous un peu froids).

## P · Profondeur

- **P1 · Ombres = hauteur.** Plus un élément est « au-dessus » (bouton < carte < menu < fenêtre modale), plus son ombre est grande et floue. Les ombres viennent d'une petite liste fixe.
- **P2 · Lumière venant du haut.** Les ombres sont décalées vers le bas, jamais vers le haut ou sur les côtés.
- **P3 · Moins de bordures.** Pour séparer deux éléments, on préfère l'espace, une différence de fond ou une ombre à une bordure. Pas de bordure en plus d'un fond déjà différent.

## I · Images et icônes

- **I1 · Taille d'image contrôlée.** Les images de tailles variées (couvertures venues de Google) sont dans un cadre de taille fixe et recadrées (`object-cover`), pour ne pas casser la grille.
- **I2 · Image qui se détache.** Une image dont le fond ressemble à celui de la page garde ses contours, grâce à une ombre légère ou une bordure intérieure transparente.
- **I3 · Icônes à leur taille.** Une icône n'est pas agrandie bien au-delà de sa taille prévue. Pour remplir plus d'espace, on la met dans une forme colorée.
- **I4 · Texte sur image lisible.** Un texte posé sur une image a un contraste constant (voile, ombre de texte ou image assombrie).

## F · Finitions

- **F1 · États vides soignés.** Quand il n'y a rien à afficher : un message utile, une action pour en sortir, et pas de filtres ni d'onglets inutiles.
- **F2 · États de chargement et d'erreur.** Chaque chargement de données a un état « en cours » et un état « erreur » compréhensibles.
- **F3 · Éléments par défaut améliorés.** Les éléments natifs visibles (cases à cocher, menus déroulants, puces de liste) suivent les couleurs du projet plutôt que l'apparence du navigateur.
- **F4 · Cohérence.** Mêmes rayons d'arrondi partout (pas de coins carrés à côté de coins arrondis) et même ton dans les textes (tutoiement ou vouvoiement, pas les deux).

## A · Accessibilité (WCAG de base)

- **A1 · Focus visible.** Chaque élément cliquable montre clairement où on est quand on navigue avec `Tab`. Pas de `outline-none` sans remplacement (`focus-visible:…`).
- **A2 · Tout au clavier.** Tout ce qui se fait à la souris se fait au clavier, dans un ordre logique. Une action est un `button`, une navigation est un `a` ou un `Link`, jamais un `div` avec `onClick`.
- **A3 · Texte alternatif.** Une image qui porte une information a un `alt` qui la décrit (la couverture : le titre du livre). Une image décorative a `alt=""`.
- **A4 · Libellés de formulaire.** Chaque champ a un libellé relié (`label` avec `htmlFor`, ou `aria-label`). Le placeholder ne remplace pas le libellé.
- **A5 · Boutons à icône seule.** Un bouton sans texte visible a un `aria-label`.
- **A6 · Structure des titres.** Un seul `h1` par page, puis des `h2` et `h3` dans l'ordre, sans sauter de niveau.
- **A7 · Langue et titre.** `index.html` déclare `lang="fr"` et l'onglet du navigateur a un titre parlant.
