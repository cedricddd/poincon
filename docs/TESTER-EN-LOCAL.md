# Tester Pointon sur ton ordinateur

Ce guide installe Pointon sur ta machine avec des données de démonstration. Rien n'est relié au site en ligne : pas de vrais clients, pas de vrais mails, pas de paiement réel.

Compte environ 15 minutes, dont une bonne partie d'attente au premier démarrage.

## 1. Ce qu'il te faut

- **Docker Desktop** (Windows ou Mac) ou Docker sur Linux : https://www.docker.com/products/docker-desktop/ — lance-le une fois installé et attends qu'il indique « running ».
- **Git** : https://git-scm.com/downloads (pas nécessaire si tu as reçu le code en fichier .zip).
- Une **application d'authentification** sur ton téléphone (Google Authenticator, Microsoft Authenticator, 2FAS…). Les comptes administrateur demandent un code à 6 chiffres à la connexion.
- Environ 3 Go d'espace libre.

## 2. Récupérer le code

Accepte d'abord l'invitation GitHub reçue par mail (le dépôt est privé). Ensuite, avec Git :

```bash
git clone -b main https://github.com/cedricddd/poincon.git pointon
cd pointon
```

Git te demandera de te connecter à GitHub la première fois : une fenêtre de navigateur s'ouvre, valide avec ton compte.

Pour récupérer plus tard les nouveautés : `git pull`, puis relance l'étape 4 (première commande seulement).

Sous Windows, utilise PowerShell. Sous Mac ou Linux, le Terminal.

## 3. Démarrer l'application

```bash
docker compose -f docker-compose.dev.yml up -d
```

Le premier démarrage télécharge et installe tout : compte 5 à 10 minutes. Pour suivre l'avancement :

```bash
docker compose -f docker-compose.dev.yml logs -f app
```

C'est prêt quand tu vois une ligne `Ready` ou `Local: http://localhost:3000`. Fais `Ctrl+C` pour quitter les logs (l'application continue de tourner).

## 4. Créer la base et les données de démo

À faire une seule fois, après le premier démarrage. Copie les trois commandes une par une :

```bash
docker compose -f docker-compose.dev.yml exec app npx prisma db push --skip-generate
docker compose -f docker-compose.dev.yml exec app node prisma/seed.js
docker compose -f docker-compose.dev.yml exec app npx tsx scripts/seed-demo.ts
```

La première crée les tables, la deuxième les formules (Free, Starter, Team…), la troisième une société fictive, « Dupont & Associés SPRL », avec 8 employés et quelques semaines de pointages.

## 5. Se connecter

Ouvre http://localhost:3000 dans ton navigateur.

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Administrateur | demo@pointon.be | Demo2024! |
| Manager | p.renard@dupont-demo.be | Demo2024! |
| Employé | t.laurent@dupont-demo.be | Demo2024! |

D'autres employés existent (s.mertens@, k.leonard@, j.pirard@… tous en `@dupont-demo.be`), avec le même mot de passe.

À la première connexion administrateur, Pointon affiche un QR code : scanne-le avec ton application d'authentification, puis tape le code à 6 chiffres. Les comptes employé et manager n'en ont pas besoin.

Pour tester côté employé et côté admin en même temps, ouvre le deuxième compte dans une fenêtre de navigation privée.

## 6. Ce qui ne marche pas en local (c'est normal)

- **Les mails** ne partent pas (invitations, mot de passe oublié, rappels). Pour ajouter un employé, crée-le directement depuis l'admin avec un mot de passe.
- **Le paiement** (changer de formule) renvoie une erreur : il n'y a pas de clé Stripe.
- **Les tâches automatiques** (rappels de 15 h, exports programmés) ne tournent pas.

## 7. Arrêter, relancer, remettre à zéro

```bash
# Arrêter
docker compose -f docker-compose.dev.yml down

# Relancer plus tard (rapide, les données sont conservées)
docker compose -f docker-compose.dev.yml up -d

# Remettre la démo à zéro (efface les pointages de la société de démo et la recrée)
docker compose -f docker-compose.dev.yml exec app npx tsx scripts/seed-demo.ts

# Tout effacer, base comprise
docker compose -f docker-compose.dev.yml down -v
```

## En cas de souci

- **La page ne s'ouvre pas** : attends encore une minute, puis regarde les logs (étape 3).
- **« port is already allocated »** : un autre programme utilise le port 3000 ou 5433. Ferme-le, ou redémarre l'ordinateur.
- **Page blanche ou liste vide après connexion** : l'étape 4 n'a pas été faite, ou une des commandes a échoué. Relance-la.
- Sinon, envoie-moi une capture d'écran et la fin des logs :

```bash
docker compose -f docker-compose.dev.yml logs --tail 100 app
```
