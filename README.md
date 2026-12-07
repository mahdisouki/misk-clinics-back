# Misk Clinics API

REST API for the marketing site and the back office. Data is stored in **MongoDB**.

## Run

MongoDB must be running as a replica set. Prisma requires that for writes. This project uses a local instance on port **27018** and the `miskclinics` database.

```powershell
npm run mongo:up
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

API: http://localhost:4000

## Admin login

- Email: `admin@miskhairclinic.com`
- Password: `Admin123!`

Change both in `.env` before production.

## Dokploy

Create a **Compose** service from this repo (`docker-compose.yml`) or an **Application** with build type Dockerfile.

- Dockerfile path: `Dockerfile`
- Context: `.`
- Container port: `4000`
- Attach a volume to `/app/uploads`

Environment:

```
JWT_SECRET=
ADMIN_EMAIL=
ADMIN_PASSWORD=
SITE_ORIGIN=https://your-site-domain
BO_ORIGIN=https://your-bo-domain
PUBLIC_BASE_URL=https://your-api-domain
RUN_SEED=true
```

Set `RUN_SEED=true` only on the first deploy, then set it to `false`.

`DATABASE_URL` for Compose is `mongodb://mongo:27017/miskclinics?replicaSet=rs0`. If you deploy the API as a standalone Application, point `DATABASE_URL` at a MongoDB replica set (Atlas or a Dokploy Mongo service with replica set enabled).

## Public (no auth)

- `POST /public/consultation`
- `GET /public/posts` `GET /public/posts/:slug`
- `GET /public/doctors` `GET /public/doctors/:slug`
- `GET /public/faqs?category=`
- `GET /public/reviews` `GET /public/results` `GET /public/cases` `GET /public/packages`
- `GET /public/settings`

## Admin (Bearer JWT)

- `POST /auth/login` `GET /auth/me`
- `GET /admin/stats`
- CRUD under `/admin/requests` `/admin/posts` `/admin/doctors` `/admin/faqs` `/admin/reviews` `/admin/results` `/admin/cases` `/admin/packages`
- `GET|PUT /admin/settings`
- `POST /admin/uploads` (multipart field `file`)
