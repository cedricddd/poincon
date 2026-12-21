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

## 8. Test de sécurité

Cette partie s'adresse à toi si tu fais un audit de sécurité. Tu as accès à tout le code, historique git compris. Teste tout ce que tu veux **sur ton installation locale**.

### Périmètre

- **Dans le périmètre** : ton installation locale (http://localhost:3000, base sur le port 5433), le code source, les dépendances, les images et la configuration Docker, les workflows GitHub Actions (en lecture).
- **Hors périmètre** : le site en ligne pointon.be et tout ce qui tourne dessus (serveur, base, mails, Stripe). Il contient les données réelles de clients, que je n'ai pas le droit de faire tester. Pas de scan, pas de brute force, pas de création de compte là-bas. Si une faille semble toucher la prod, décris-la dans le rapport sans l'essayer en ligne.
- Le dépôt t'est ouvert en **lecture seule**. Ne pousse rien. Si tu veux proposer une correction, mets-la dans le rapport ou envoie-moi un patch.

### Avoir tous les rôles en local

Les comptes de l'étape 5 donnent Administrateur, Manager et Employé. Pour le **super-admin** (gestion de toutes les sociétés), choisis un mot de passe et lance :

```bash
docker compose -f docker-compose.dev.yml exec -e SUPER_ADMIN_PASSWORD='ChoisisUnMotDePasse!' app node prisma/seed-superadmin.js
```

Connecte-toi ensuite avec `cedric@ced-it.be` et ce mot de passe. Ce compte n'existe que sur ta machine.

Pour tester l'isolation entre sociétés (un utilisateur d'une société qui lit ou modifie les données d'une autre), crée une deuxième société par l'inscription http://localhost:3000/fr/signup (pas de confirmation par mail, le compte est utilisable tout de suite).

### Ce qui m'intéresse le plus

- Accès aux données d'une autre société (IDOR, identifiants dans les URL et les corps de requêtes).
- Montée de rôle : employé → manager → admin → super-admin.
- Authentification : 2FA obligatoire des admins, réinitialisation du mot de passe, jetons d'invitation, sessions.
- Pointage : falsification d'un pointage (QR de site, borne kiosque, heure, règles d'arrivée), modification sans trace dans l'audit.
- Routes cron (`/api/cron/*`, en-tête `x-cron-secret`), webhooks Stripe, exports PDF/Excel et téléversement de logo.
- Secrets oubliés dans le code ou l'historique git, dépendances vulnérables (`npm audit`).

### Le rapport

Une fiche par problème :

- un titre court et une gravité (critique, élevée, moyenne, faible, info) ;
- le rôle utilisé et les étapes pour reproduire (requête HTTP ou commande) ;
- ce que ça permet concrètement (quelles données, quel compte) ;
- le fichier ou la route concernée si tu l'as trouvée, et une piste de correction.

Envoie-le à cedric@pointon.be, en PDF ou en Markdown. Ne mets pas le détail des failles dans une issue GitHub ni sur un canal public.

## En cas de souci

- **La page ne s'ouvre pas** : attends encore une minute, puis regarde les logs (étape 3).
- **« port is already allocated »** : un autre programme utilise le port 3000 ou 5433. Ferme-le, ou redémarre l'ordinateur.
- **Page blanche ou liste vide après connexion** : l'étape 4 n'a pas été faite, ou une des commandes a échoué. Relance-la.
- Sinon, envoie-moi une capture d'écran et la fin des logs :

```bash
docker compose -f docker-compose.dev.yml logs --tail 100 app
```
