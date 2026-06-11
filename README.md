# RH Facturation

Application de gestion et rappel de facturation des missions RH.

## Développement local

PostgreSQL est requis (le projet n'utilise plus SQLite). Le plus simple :

```bash
# 1. Lancer un Postgres local
docker run -d --name rh-postgres -e POSTGRES_PASSWORD=dev -p 5432:5432 postgres:16

# 2. Variables d'env
cp .env.production.example .env.local
#   → DATABASE_URL="postgresql://postgres:dev@localhost:5432/postgres?schema=public"
#   → AUTH_SECRET au moins 32 caractères

# 3. Schéma + dépendances
npm install
npx prisma migrate dev --name init
npm run dev
```

## Variables d'environnement

| Variable | Description |
|---|---|
| `DATABASE_URL` | URL PostgreSQL, ex : `postgresql://user:pass@host:5432/dbname?schema=public` |
| `SMTP_HOST` | Serveur SMTP |
| `SMTP_PORT` | Port SMTP (587 ou 465) |
| `SMTP_USER` | Utilisateur SMTP |
| `SMTP_PASS` | Mot de passe SMTP |
| `SMTP_FROM` | Expéditeur affiché |
| `RH_EMAIL` | Destinataire des rappels automatiques |
| `CRON_SECRET` | Secret Bearer pour la route cron |
| `AUTH_SECRET` | Secret pour signer les cookies de session (≥ 32 caractères en prod) |

## Authentification

L'accès à l'application est protégé. Créez un compte avec :

```bash
npm run user:create -- email@exemple.com motdepasse "Prénom Nom"
```

La commande peut être relancée pour mettre à jour le mot de passe ou le nom.

## Route cron

Déclencher manuellement les rappels :

```bash
curl -X POST https://votredomaine.com/api/cron/send-reminders \
  -H "Authorization: Bearer <CRON_SECRET>"
```

## Déploiement o2switch (cPanel + Passenger)

Hébergement mutualisé : pas de root, pas de pm2 — Passenger lance `server.js` automatiquement.

### 1. Prérequis dans cPanel

- **Sous-domaine** `rh.olona-talents.com` créé, pointant vers un dossier (ex. `/home/USER/apps/rh-facturation`).
- **Base PostgreSQL** créée (DB + utilisateur + mot de passe) dans cPanel → *Bases de données PostgreSQL*.
- **SSH activé**.

### 2. Premier déploiement

En SSH :

```bash
# Activer Node 20 (commande spécifique o2switch — voir « Setup Node.js App »
# puis bouton « Enter to the virtual environment ». La ligne s'affiche dans
# l'interface, du genre :
source /home/USER/nodevenv/apps/rh-facturation/20/bin/activate

cd ~/apps/rh-facturation
git clone <url-repo> .

cp .env.production.example .env.production.local
nano .env.production.local
#   → remplir DATABASE_URL, AUTH_SECRET, CRON_SECRET, SMTP_*

# Générer des secrets aléatoires (à coller dans .env.production.local) :
openssl rand -base64 48   # → AUTH_SECRET
openssl rand -base64 32   # → CRON_SECRET

npm ci   # installe tout, devDeps compris (nécessaires pour le build)
npx prisma generate
npx prisma migrate deploy || npx prisma db push
npm run build

# Créer un premier utilisateur
npm run user:create -- s.maurel@olona-outsourcing.com 'MotDePasseFort' "Sébastien Maurel"
```

### 3. Configurer « Setup Node.js App » (cPanel)

| Champ | Valeur |
|---|---|
| Node.js version | **20.x** |
| Application mode | **Production** |
| Application root | `apps/rh-facturation` |
| Application URL | `rh.olona-talents.com` |
| Application startup file | `server.js` |
| Environment variables | recopier celles de `.env.production.local` (DATABASE_URL, AUTH_SECRET, …) |

Cliquer **Save** puis **Restart**. L'app est en ligne sur https://rh.olona-talents.com.

> ⚠️ `NODE_ENV` est posé automatiquement à `production` par Passenger.
> ⚠️ Le `PORT` est fourni dynamiquement par Passenger — `server.js` le lit déjà.

### 4. Cron des rappels (cPanel → Tâches planifiées)

```cron
0 8 * * * /usr/bin/curl -s -X POST https://rh.olona-talents.com/api/cron/send-reminders -H "Authorization: Bearer <CRON_SECRET>" >> ~/logs/rh-rappels.log 2>&1
```

### 5. Mises à jour

```bash
source /home/USER/nodevenv/apps/rh-facturation/20/bin/activate
cd ~/apps/rh-facturation
git pull
npm ci --omit=dev=false
npx prisma generate
npx prisma migrate deploy
npm run build
# Puis cliquer « Restart » dans cPanel → Setup Node.js App
touch tmp/restart.txt   # alternative pour forcer un redémarrage Passenger
```

## Import CSV/Excel

Format attendu (en-têtes obligatoires) :

```
clientName,clientEmail,talentName,missionTitle,invoiceAmount,currency,billingDate,periodStart,periodEnd,invoiceStatus,internalNote
Acme Corp,acme@example.com,Alice Dupont,Dev Web,1500,EUR,2026-06-15,2026-06-01,2026-06-30,TO_INVOICE,
```

Les colonnes `invoiceStatus` et `internalNote` sont optionnelles. Les dates doivent être au format `YYYY-MM-DD`.
