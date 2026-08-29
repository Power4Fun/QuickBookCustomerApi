# Deploy to GitHub and Vercel

This project is set up to deploy as a Vercel Serverless Function. The route mapping is defined in [vercel.json](vercel.json), and the API endpoint is `/customers`.

## 1) Prerequisites

Before you deploy, make sure you have:

- A GitHub account with permission to push to the repository
- A Vercel account
- Your QuickBooks environment values ready:
  - `QB_REALM_ID`
  - `QB_ACCESS_TOKEN`
- Node.js installed locally

## 2) Confirm the repository is ready

From the project folder:

```bash
git remote -v
git status
git branch
```

This repo is already configured with a GitHub remote:

```bash
origin  https://github.com/Power4Fun/QuickBookCustomerApi.git
```

If needed, make sure the branch is `main`:

```bash
git branch -M main
```

## 3) Commit the code to GitHub

From the project root:

```bash
git add .
git commit -m "Deploy QuickBooks PowerBI API"
git push -u origin main
```

If you have not logged in to GitHub on this machine, the terminal will prompt you for authentication. Complete the login flow and retry the push.

## 4) Create a new Vercel project

1. Open https://vercel.com
2. Sign in with your GitHub account.
3. Click `Add New` → `Project`
4. Select the repository `Power4Fun/QuickBookCustomerApi`
5. Choose the project name, for example:
   - `quickbooks-powerbi-api`
   - or any name you prefer
6. Keep the default framework settings as they are for this project.
7. Click `Import`

## 5) Add environment variables in Vercel

After the project is created, go to:

- Project → Settings → Environment Variables

Add these variables:

```bash
QB_REALM_ID=your_quickbooks_realm_id
QB_ACCESS_TOKEN=your_quickbooks_access_token
```

Important:
- Use the production environment for the app.
- If you want preview deployments, add the variables there as well.

## 6) Deploy the app

1. In the Vercel project dashboard, click `Deployments`
2. Trigger a redeploy if needed
3. Wait for the build to finish

Vercel will use the repository and the route mapping in [vercel.json](vercel.json). The route will be published as:

```text
https://<your-project-name>.vercel.app/customers
```

## 7) Verify the deployment

Once the deployment is finished, test the app with:

```bash
curl https://<your-project-name>.vercel.app/customers
```

Expected behavior:
- Response status should be `200`
- Response body should be JSON returned from QuickBooks

If the endpoint is failing, check:
- Vercel build logs
- Environment variables are set correctly
- The QuickBooks access token is valid
- The route mapping in [vercel.json](vercel.json) is correct

## 8) Useful notes for this repo

This repository contains two API entry points:

- [api/customers.js](api/customers.js) — local Express server used for local development
- [api/customers.vc.js](api/customers.vc.js) — Vercel serverless handler used in deployment

The serverless route is configured as:

```json
{
  "version": 2,
  "routes": [
    { "src": "/customers", "dest": "/api/customers.vc.js" }
  ]
}
```

That is why the deployed endpoint is `/customers` rather than a root path.

## 9) If you want a fresh deployment

If you want to deploy a completely new Vercel app instead of updating the existing one:

1. Create a new project in Vercel
2. Import the GitHub repo again
3. Choose a new project name
4. Re-add `QB_REALM_ID` and `QB_ACCESS_TOKEN`
5. Deploy again

## 10) Quick command summary

```bash
git add .
git commit -m "Deploy QuickBooks PowerBI API"
git push -u origin main
```

Then in Vercel:

- Import repo
- Add environment variables
- Deploy
- Test `/customers`

## Important note

This workspace can prepare the repository and provide the exact deployment steps, but the actual GitHub push and Vercel project creation require your authenticated GitHub and Vercel login sessions on your machine.
