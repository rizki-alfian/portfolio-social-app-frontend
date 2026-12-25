# Deployment — Frontend

> 🇬🇧 English · [🇮🇩 Bahasa Indonesia](./DEPLOYMENT-id.md)

The frontend is deployed to [Vercel](https://vercel.com). The backend has [its own guide](https://github.com/rizki-alfian/portfolio-social-app-backend/blob/main/DEPLOYMENT.md).

## First time

1. Import this GitHub repo in Vercel. Keep the default root directory; the Vite build is detected automatically.
2. Set the environment variable:

   ```
   VITE_API_URL=https://<backend-domain>
   ```

3. Deploy.
4. In the backend, set `CORS_ORIGIN` to this Vercel domain.

`VITE_API_URL` is read at build time, so redeploy after changing it. The backend must use HTTPS, because browsers block HTTP calls from HTTPS pages.

`vercel.json` sends every route to `index.html`, so `/messages` and `/auth/callback` don't return a 404 when opened directly.

## Continuous deployment

Pushing to `main` triggers a build in GitHub Actions and a deploy on Vercel. If the API changes too, deploy the backend first and make sure the old frontend still works.

`CORS_ORIGIN` accepts a single origin, so Vercel preview deployments can't call the production API.

## Rollback

Pick a previous deployment in the Vercel dashboard and promote it to production.
