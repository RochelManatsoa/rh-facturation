# RH Facturation

Application de gestion et rappel de facturation des missions RH.

## Développement local

```bash
npm install
npx prisma migrate dev
npm run dev
```

Copier `.env.local` et remplir les variables SMTP, RH_EMAIL et CRON_SECRET.

## Variables d'environnement

| Variable | Description |
|---|---|
| `DATABASE_URL` | Chemin SQLite, ex : `file:./dev.db` |
| `SMTP_HOST` | Serveur SMTP |
| `SMTP_PORT` | Port SMTP (587 ou 465) |
| `SMTP_USER` | Utilisateur SMTP |
| `SMTP_PASS` | Mot de passe SMTP |
| `SMTP_FROM` | Expéditeur affiché |
| `RH_EMAIL` | Destinataire des rappels automatiques |
| `CRON_SECRET` | Secret Bearer pour la route cron |

## Route cron

Déclencher manuellement les rappels :

```bash
curl -X POST https://votredomaine.com/api/cron/send-reminders \
  -H "Authorization: Bearer <CRON_SECRET>"
```

## Déploiement VPS (PM2 + Nginx)

### 1. Préparer le serveur

```bash
# Node.js ≥ 20 requis
node -v

npm install -g pm2
```

### 2. Déployer l'application

```bash
git clone <repo> /var/www/rh-facturation
cd /var/www/rh-facturation

npm install
cp .env.local .env.production.local
# Éditer .env.production.local avec les vraies valeurs

npx prisma migrate deploy
npm run build
```

### 3. Lancer avec PM2

```bash
pm2 start npm --name "rh-facturation" -- start
pm2 save
pm2 startup   # suivre les instructions affichées
```

Vérifier les logs :

```bash
pm2 logs rh-facturation
```

### 4. Configurer Nginx

```nginx
server {
    listen 80;
    server_name votredomaine.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo nginx -t && sudo systemctl reload nginx
# Optionnel : HTTPS avec Certbot
sudo certbot --nginx -d votredomaine.com
```

### 5. Cron système pour les rappels automatiques

```bash
# Envoyer les rappels chaque jour à 8h
crontab -e
```

```
0 8 * * * curl -s -X POST https://votredomaine.com/api/cron/send-reminders \
  -H "Authorization: Bearer <CRON_SECRET>" >> /var/log/rh-rappels.log 2>&1
```

### 6. Mises à jour

```bash
cd /var/www/rh-facturation
git pull
npm install
npx prisma migrate deploy
npm run build
pm2 restart rh-facturation
```

## Import CSV/Excel

Format attendu (en-têtes obligatoires) :

```
clientName,clientEmail,talentName,missionTitle,invoiceAmount,currency,billingDate,periodStart,periodEnd,invoiceStatus,internalNote
Acme Corp,acme@example.com,Alice Dupont,Dev Web,1500,EUR,2026-06-15,2026-06-01,2026-06-30,TO_INVOICE,
```

Les colonnes `invoiceStatus` et `internalNote` sont optionnelles. Les dates doivent être au format `YYYY-MM-DD`.
