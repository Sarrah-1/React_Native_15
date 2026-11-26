# Lab 15 : Application sécurisée avec JWT (React Native)

![Schéma de l'application](assets/15.jpeg)
![Schéma de l'application](assets/152.jpeg)
![Schéma de l'application](assets/15.jpg)

Application mobile avec **connexion**, **token JWT** stocké de façon sécurisée et **écrans protégés**.

## Ce que fait l'application

- Inscription et connexion
- Token stocké dans `expo-secure-store`
- Session restaurée au démarrage
- Renouvellement automatique du token
- Gestion des étudiants : seul l'**admin** peut supprimer

## Lancer le serveur (terminal 1)

Node.js suffit, rien à installer :

```
cd server
node server.js
```

## Lancer l'application (terminal 2)

```
npx create-expo-app@latest Lab15App --template blank-typescript
cd Lab15App
npx expo install expo-secure-store expo-constants react-native-screens react-native-safe-area-context
npm install axios @react-navigation/native @react-navigation/native-stack
```

Copier le dossier `src` et le fichier `App.tsx` de ce projet dans `Lab15App` (remplacer `App.tsx`), puis :

```
npx expo start
```

Le téléphone et le PC doivent être sur le **même Wi-Fi**.

## Comptes de test

- `admin@test.com` / `Admin123!` (admin)
- `etudiant@test.com` / `Etudiant123!` (étudiant)

## Fichiers

- `server/server.js` : API (JWT, rôles)
- `src/services/api.ts` : Axios et intercepteurs
- `src/context/AuthContext.tsx` : connexion et session
- `src/screens/` : écrans de l'application
