# QuickBooks-PowerBI-API

This repo provides a small API that fetches QuickBooks `Customer` data.

Local run

1. Copy `.env.example` to `.env` and fill values (`QB_REALM_ID`, `QB_ACCESS_TOKEN`).
2. Install dependencies:
```
npm install
```
3. Run locally:
```
node api/customers.js
```

Vercel deployment

1. Push this repository to GitHub.
2. In Vercel, import the GitHub repo and set the environment variables `QB_REALM_ID` and `QB_ACCESS_TOKEN` in the project settings.
3. Deploy — the route `/customers` will be handled by a serverless function.
