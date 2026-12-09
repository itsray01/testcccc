# Free OneMap Proxy Setup (Cloudflare Workers — Zero Credit Card)

This 1-file Cloudflare Worker keeps your OneMap login private, automatically refreshes OneMap's 3-day token, and powers live Singapore postal code autocomplete + Public Transport (MRT/Bus) & Drive routes on your GitHub Pages wedding website.

## Step 1: Register a Free OneMap Account (1 min)
1. Go to [https://www.onemap.gov.sg/apidocs/register](https://www.onemap.gov.sg/apidocs/register)
2. Register with your email & password and verify your email.

## Step 2: Deploy the Free Cloudflare Worker (2 min, no credit card)
1. Sign up / log in at [https://dash.cloudflare.com](https://dash.cloudflare.com) (free plan).
2. In the left sidebar, go to **Compute (Workers) → Workers & Pages → Create → Create Worker**.
3. Name it (e.g. `wedding-onemap-proxy`) and click **Deploy**.
4. Click **Edit Code**, replace all code with the contents of [`worker.js`](./worker.js), and click **Deploy**.
5. Go to **Settings → Variables and Secrets → Add** and add two **Secret** variables:
   - `ONEMAP_EMAIL` = your OneMap email
   - `ONEMAP_PASSWORD` = your OneMap password
   *(Optional: add a plain Text variable `ALLOWED_ORIGIN` = `https://itsray01.github.io`, though it already defaults to that.)*
6. Click **Save & Deploy**.

## Step 3: Paste Your Worker URL into `script.js`
1. Copy your Worker URL (e.g. `https://wedding-onemap-proxy.<your-subdomain>.workers.dev`).
2. Test `https://<your-worker-url>/health` in your browser — you should see `{"ok":true,"service":"onemap-wedding-proxy"}`.
3. Paste your Worker URL into `ONEMAP_PROXY_URL` at the top of `../script.js` (line 19) and commit/push!
