---
name: revisio-git
description: Revisa el codi abans de fer commit buscant errors de seguretat, mala aplicació de patrons i falta de tests.
---
Quan l'usuari demani revisar la feina o preparar un commit:
1. Executa `git status` i `git diff` per veure tots els canvis pendents.
2. Comprova que es compleixen els patrons de disseny definits a `AGENTS.md`.
3. Verifica que no hi hagi claus API, contrasenyes o dades sensibles exposades.
4. Si tot és correcte, proposa un missatge seguint Conventional Commits i espera confirmació.