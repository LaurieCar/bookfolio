---
name: fin-de-seance
description: Clôturer une séance de travail sur BookFolio en mettant à jour le journal (docs/00-journal.md) et la todo (docs/06-todo.md), puis en proposant un message de commit. À utiliser quand je dis que j'ai fini, qu'on s'arrête pour aujourd'hui, ou que je tape /fin-de-seance.
---

# Fin de séance

## 1. Voir ce qui a été fait

- Lancer `git status`, `git diff` et `git log --oneline -10` pour repérer le travail de la séance (fichiers modifiés et commits du jour).
- Tenir compte aussi de ce qui a été dit dans la conversation : notions apprises, décisions prises, problèmes rencontrés.

## 2. Mettre à jour `docs/00-journal.md`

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

## 3. Mettre à jour `docs/06-todo.md`

- Cocher (`[ ]` → `[x]`) uniquement les tâches vraiment terminées, en s'appuyant sur le code et pas seulement sur la conversation.
- En cas de doute sur une case, ne pas la cocher et me poser la question.

## 4. Proposer le commit

- Proposer un message au format `type(portée): message`, en français (ex. `feat(client): page ajouter un livre`).
- **Ne pas commiter** : me donner la commande et me laisser la lancer, sauf si je demande explicitement de le faire.
- `docs/` est dans le `.gitignore` : les mises à jour du journal et de la todo ne font pas partie du commit, c'est normal.

## 5. Résumer

Terminer par un court résumé : ce qui a été noté dans le journal, les cases cochées, et la prochaine action.
