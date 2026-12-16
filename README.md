# PrestecLlibre

Aplicació web per gestionar préstecs de llibres de manera personal. Cada usuari inicia sessió amb Google i només pot veure i gestionar els seus propis préstecs.

## Stack

- **Next.js** (App Router) + **TypeScript** (strict)
- **Tailwind CSS**
- **Firebase**: Authentication (Google) + Cloud Firestore
- **Vercel** (desplegament)

## Estructura del projecte

- `src/lib/firebase/` – inicialització de Firebase (client)
- `src/services/` – accés a dades de Firestore (Repository Pattern)
- `src/context/` / `src/hooks/` – autenticació (`AuthProvider` / `useAuth`)
- `src/types/` – tipus TypeScript (`Loan`, `UserProfile`)
- `src/components/` – components d'interfície
- `src/app/` – rutes i layout (App Router)

## Prerequisits

- Node.js 20+ i npm
- Un compte de Google/Firebase
- (Per desplegar) Un compte de GitHub i un compte de Vercel

## 1. Configurar Firebase

1. Entra a [Firebase Console](https://console.firebase.google.com/) i crea un projecte nou (o fes servir un d'existent).
2. **Registra una aplicació web** dins del projecte:
   - A la pàgina principal del projecte, fes clic a la icona web (`</>`).
   - Dona-li un nom (ex. `prestecllibre`) i registra l'app.
   - Copia la configuració que et mostra (`apiKey`, `authDomain`, `projectId`, etc.). La necessitaràs al pas 2.
3. **Activa Authentication amb Google**:
   - Al menú lateral: *Build > Authentication > Get started*.
   - Pestanya *Sign-in method* > selecciona **Google** > activa'l.
   - Tria un correu de suport del projecte i desa.
4. **Crea la base de dades Firestore**:
   - Al menú lateral: *Build > Firestore Database > Create database*.
   - Tria la ubicació que prefereixis i crea-la (pots començar en mode producció).
5. **Configura les regles de seguretat de Firestore**:
   - A *Firestore Database > Rules*, substitueix les regles pel contingut del fitxer [`firestore.rules`](./firestore.rules) d'aquest repositori:
     ```txt
     rules_version = '2';

     service cloud.firestore {
       match /databases/{database}/documents {
         match /tasks/{taskId} {
           allow create: if request.auth != null
             && request.resource.data.userId == request.auth.uid;
           allow read, update, delete: if request.auth != null
             && resource.data.userId == request.auth.uid;
         }
       }
     }
     ```
   - Publica les regles. Això garanteix que cada usuari només pugui llegir i modificar els seus propis documents (camp `userId`).
6. (Opcional però recomanat) A *Authentication > Settings > Authorized domains*, comprova que hi ha `localhost`. Quan despleguis a Vercel, hauràs d'afegir-hi també el domini de Vercel (vegeu el pas 5).

## 2. Connectar l'aplicació amb Firebase

1. Copia el fitxer d'exemple de variables d'entorn:
   ```bash
   cp .env.example .env.local
   ```
   A Windows (PowerShell):
   ```powershell
   Copy-Item .env.example .env.local
   ```
2. Obre `.env.local` i omple els valors amb la configuració del teu projecte Firebase (pas 1.2):

   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=la_teva_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=el_teu_projecte.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=el_teu_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=el_teu_projecte.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=el_teu_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=el_teu_app_id
   ```

   > Important: no pugis mai `.env.local` al repositori. El fitxer `.gitignore` ja l'ignora.

L'aplicació llegeix aquestes variables a `src/lib/firebase/client.ts` per inicialitzar Firebase (Auth + Firestore).

## 3. Executar en local

Instal·la les dependències i arrenca el servidor de desenvolupament:

```bash
npm install
npm run dev
```

Obre [http://localhost:3000](http://localhost:3000). Inicia sessió amb Google i crea un préstec per comprovar que es desa a Firestore.

## 4. Tests i verificació

Executa els tests unitaris del servei:

```bash
npm run test
```

Comprovacions de qualitat (les mateixes que cal passar abans de fer commit):

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## 5. Desplegar a Vercel

1. **Puja el projecte a GitHub** (si encara no hi és):
   - Crea un repositori a GitHub.
   - Afegeix el remot i fes push:
     ```bash
     git remote add origin https://github.com/<usuari>/<repo>.git
     git push -u origin main
     ```
2. **Importa el projecte a Vercel**:
   - Entra a [vercel.com](https://vercel.com) i inicia sessió (amb GitHub).
   - Fes clic a *Add New... > Project* i importa el repositori.
   - Vercel detectarà automàticament que és un projecte Next.js.
3. **Configura les variables d'entorn a Vercel** (abans de desplegar):
   - A la pantalla d'importació (o a *Project Settings > Environment Variables*), afegeix les mateixes variables de `.env.local`:
     - `NEXT_PUBLIC_FIREBASE_API_KEY`
     - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
     - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
     - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
     - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
     - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - Assigna-les als entorns que necessitis (Production/Preview/Development).
4. Fes clic a **Deploy**. Vercel construirà i publicarà l'aplicació.
5. **Autoritza el domini de Vercel a Firebase** (imprescindible per al login):
   - Copia la URL del desplegament (ex. `https://el-teu-projecte.vercel.app`).
   - A Firebase Console: *Authentication > Settings > Authorized domains > Add domain*.
   - Afegeix el domini de Vercel (sense `https://`, ex. `el-teu-projecte.vercel.app`).

## 6. Testejar el desplegament

1. Obre la URL de Vercel del projecte.
2. Fes clic a **Continua amb Google** i inicia sessió.
3. Crea un préstec nou (títol, persona, data) i comprova que apareix al llistat.
4. Marca un préstec com a **Retornat** i comprova que canvia l'estat.
5. Elimina un préstec i comprova que desapareix.
6. Obre l'app en una finestra d'incògnit amb un altre compte de Google i verifica que **no** veus els préstecs del primer usuari (aïllament per `userId`).
7. (Opcional) A Firebase Console > Firestore Database, confirma que els documents es creen a la col·lecció `tasks` amb el camp `userId` correcte.

## Notes

- Les claus `NEXT_PUBLIC_FIREBASE_*` són identificadors públics del projecte Firebase; la seguretat real es basa en les regles de Firestore i en els dominis autoritzats d'Authentication.
- La col·lecció de Firestore utilitzada és `tasks` (cada document representa un préstec amb `userId`).
