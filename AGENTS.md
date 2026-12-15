# AGENTS.md - Regles i Arquitectura del Projecte

## 1. Descripció del Projecte
Aplicació web de gestió de prestec de llibres (PrestecLlibre App) multiusuari amb autenticació mitjançant Google, persistència en temps real/núvol i desplegament continu a Vercel.

## 2. Stack Tecnològic Obligatori
- **Framework:** Next.js (App Router, versió estable més recent).
- **Llenguatge:** TypeScript en mode estricte (`"strict": true` al `tsconfig.json`). Prohibit l'ús de `any`.
- **Estils:** Tailwind CSS.
- **Autenticació i Base de Dades:** Firebase (Firebase Authentication amb Google Provider + Cloud Firestore).
- **Desplegament:** Vercel (connectat mitjançant integració amb GitHub).

## 3. Arquitectura i Patrons de Disseny
- **Separació de responsabilitats:**
  - `src/lib/firebase/`: Configuració i inicialització singleton de Firebase (client).
  - `src/services/`: Capa d'accés a dades (Repository Pattern). Totes les crides a Firestore (`addDoc`, `getDocs`, `updateDoc`, `deleteDoc`, `onSnapshot`) han d'estar encapsulades aquí. Els components de React **mai** importaran directament funcions de `firebase/firestore`.
  - `src/context/` o `src/hooks/`: Gestió de l'estat global d'autenticació (`AuthContext` / `useAuth`).
  - `src/types/`: Interfícies i tipus de TypeScript (ex: `Task`, `UserProfile`).
  - `src/components/`: Components d'interfície reutilitzables i nets de lògica de negoci.
- **Componentització:** Separa clarament els *Server Components* dels *Client Components* (afegeix `'use client'` només als components que requereixin hooks o interacció amb Firebase Client SDK).

## 4. Seguretat i Gestió de Dades (Firebase)
- **Variables d'entorn:** Totes les claus públiques de Firebase han d'anar amb prefix `NEXT_PUBLIC_FIREBASE_*` dins de `.env.local`. No facis mai *hardcode* de cap clau al codi.
- **Model de dades a Firestore:**
  - Col·lecció principal: `tasks`.
  - Cada document de prestec ha d'incloure obligatòriament el camp `userId` (corresponent al `uid` de Firebase Auth) per garantir l'aïllament de dades entre usuaris.
- **Regles de Seguretat:** Genera i mantén actualitzat un fitxer `firestore.rules` a l'arrel del projecte on només es permeti llegir, crear, editar i esborrar documents si `request.auth != null && request.auth.uid == resource.data.userId` (o `request.resource.data.userId` en creació).

## 5. Control de Versions (Git i GitHub)
- **Commits atòmics:** Fes un commit cada vegada que completis una funcionalitat, component o correcció verificada.
- **Conventional Commits:** Escriu sempre els missatges de commit en català o anglès seguint el format:
  - `feat: descripció de la nova funcionalitat`
  - `fix: descripció de la correcció`
  - `chore: configuració, dependències o tasques de manteniment`
  - `docs: canvis a la documentació`
- **Protecció de fitxers:** Assegura't que `.env.local` i `.env*.local` estiguin sempre al `.gitignore`.
- **Branques:** Treballa sobre `main` per a fites estables o crea branques `feat/<nom>` per a funcionalitats complexes. No facis `git push` sense confirmació explícita de l'usuari.

## 6. Verificació abans de cada Commit
Abans de donar per acabada una tasca i fer commit:
1. Executa `npm run lint` per assegurar que no hi ha errors de sintaxi ni de regles de Next.js.
2. Executa `npx tsc --noEmit` per verificar que no hi ha cap error de tipus de TypeScript.
3. Comprova que l'aplicació compila correctament si s'han fet canvis estructurals (`npm run build`).