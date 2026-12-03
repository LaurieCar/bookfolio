---
name: fin-de-seance
description: Clôturer une séance de travail sur BookFolio en relisant le code de la séance (/code-review, points notés dans docs/10-revue-de-code.md), en mettant à jour le journal (docs/00-journal.md) et la todo (docs/06-todo.md), puis en proposant un message de commit. À utiliser quand je dis que j'ai fini, qu'on s'arrête pour aujourd'hui, ou que je tape /fin-de-seance.
---

# Fin de séance

## 1. Voir ce qui a été fait

- Lancer `git status`, `git diff` et `git log --oneline -10` pour repérer le travail de la séance (fichiers modifiés et commits du jour).
- Repérer le **premier commit de la séance** (le plus ancien du jour, avec `git log --since="<AAAA-MM-JJ> 00:00" --reverse --format="%h %ad %s" --date=short`). ⚠️ Garder `00:00` : sans heure, git prend l'heure actuelle et ne trouve aucun commit de la journée. La base de la relecture est son parent : `<premier>^`.
- Tenir compte aussi de ce qui a été dit dans la conversation : notions apprises, décisions prises, problèmes rencontrés.

## 2. Relire le code de la séance (`/code-review`)

Décidé le 03/12 : relecture **automatique**, au niveau **moyen**, sauf si la séance n'a pas touché au code.

- **Sauter cette étape** (et le dire en une ligne dans le résumé) si aucun commit de la séance ni aucun changement en cours ne touche `server/` ou `client/` (vérifier avec `git diff --name-only <premier>^ HEAD` et `git status`).
- Sinon, lancer le skill `code-review` (outil Skill) au niveau `medium`, sur **tout ce que la séance a changé** : les commits de la séance **et** les changements pas encore commités. Les commits étant déjà faits, la relecture « par défaut » (changements en cours) ne suffit pas : lui donner la plage `<premier>^..HEAD` comme cible (arguments `medium <premier>^..HEAD`, testé le 03/12 : ça marche). Si le skill n'accepte pas de plage de commits, lui donner à la place la liste des fichiers de `server/` et `client/` modifiés pendant la séance.
- **Ne rien corriger** pendant la fin de séance (pas de `--fix`) : on ne fait que noter.
- Ajouter **chaque point** relevé dans `docs/10-revue-de-code.md`, section « 🔍 À trier », sous un titre daté `### JJ/MM/AAAA · Séance N`, au format du fichier :
  - `- [ ] **gravité** · [fichier:ligne](chemin#Lligne) : le problème, en une ou deux phrases simples (et ce qui arriverait concrètement)`
  - gravité : 🔴 bug, 🟠 à améliorer, ⚪ détail
- Si la relecture ne trouve rien, l'écrire aussi (« Rien à signaler »), pour garder la trace qu'elle a eu lieu.
- Dans le journal, « 📍 Où j'en suis » : indiquer le nombre de points à trier (ex. « 🔍 3 points de revue à trier, voir doc 10 »).

## 3. Mettre à jour `docs/00-journal.md`

- **📍 Où j'en suis** : mettre à jour « Étape actuelle » et « Prochaine action ». Retirer les points devenus faux.
- **✅ Les décisions prises** : ajouter une ligne au tableau pour chaque nouvelle décision (Sujet | Choix | Pourquoi).
- **🗒️ Historique des séances** : toujours ajouter une entrée datée pour la séance du jour (ou compléter celle du jour si elle existe déjà), au format des entrées existantes :

  ```markdown
  ### JJ/MM/AAAA · Séance N : titre court
  - Ce que j'ai fait : ...
  - Appris :
    - ...
  - Prochaine étape : ...
  ```

  Reprendre le numéro de la dernière séance + 1.
- **❓ Questions et idées en attente** : ajouter les questions restées ouvertes.

## 4. Mettre à jour `docs/06-todo.md`

- Cocher (`[ ]` → `[x]`) uniquement les tâches vraiment terminées, en s'appuyant sur le code et pas seulement sur la conversation.
- En cas de doute sur une case, ne pas la cocher et me poser la question.

## 5. Proposer le commit

- Proposer un message au format `type(portée): message`, en français (ex. `feat(client): page ajouter un livre`).
- **Ne pas commiter** : me donner la commande et me laisser la lancer, sauf si je demande explicitement de le faire.
- `docs/` est dans le `.gitignore` : les mises à jour du journal et de la todo ne font pas partie du commit, c'est normal.

## 6. Résumer

Terminer par un court résumé : les points de revue notés (nombre et les plus graves, ou « relecture sautée : pas de code »), ce qui a été noté dans le journal, les cases cochées, et la prochaine action.
