# Artefacts du modèle

Copier ici les 4 fichiers issus de l'ancien projet d'entraînement :

- `best_model.pt` — poids du modèle ResNet18 fine-tuné
- `ood_reference.pt` — référence Mahalanobis (features PCA) pour la détection hors-sujet
- `quality_thresholds.pkl` — seuils de netteté/exposition calibrés
- `temperature.json` — paramètre T du Temperature Scaling

Ces fichiers sont volontairement exclus de git (voir `.gitignore`, trop
volumineux) — à copier manuellement sur chaque poste ou serveur de déploiement,
ou à gérer via git-lfs si tu veux les versionner proprement.

Le fichier `visualization.py` (Grad-CAM) sera ajouté à côté au Sprint 2,
dans `backend/app/ml/`.
