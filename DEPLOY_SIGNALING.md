# 🚀 Deploying AntigravityDB Signaling Server on Render (Free)

This guide shows you how to deploy the WebSocket signaling server for **free** using Render. This is required for real-time collaboration to work reliably.

---

## 1. Prerequisites

1.  **Push to GitHub**: Ensure your latest code (including `signaling-server.mjs` and the updated `package.json`) is pushed to your GitHub repository.
2.  **Dependencies Check**: We moved `ws` to `dependencies` in `package.json` so Render can run it.

---

## 2. Create Render Web Service

1.  **Sign Up/Login**: Go to [dashboard.render.com](https://dashboard.render.com/) and log in with GitHub.
2.  **New Service**: Click the **"New +"** button and select **"Web Service"**.
3.  **Connect Repo**: Select your `antigravitydb` repository from the list.
4.  **Configure Settings**:
    *   **Name**: `antigravity-signal` (or any unique name).
    *   **Region**: Choose the one closest to your users (e.g., Frankfurt, Oregon, Singapore).
    *   **Branch**: `main` (or the branch you are working on).
    *   **Root Directory**: Leave blank (defaults to root).
    *   **Runtime**: **Node**.
    *   **Build Command**: `npm install`
    *   **Start Command**: `node signaling-server.mjs`
5.  **Instance Type**: Select **"Free"** ($0/month).
6.  **Environment Variables** (Optional):
    *   Render defaults to port `10000`. Our server code supports `process.env.PORT`, so no extra config is needed.
7.  **Click "Create Web Service"**.

---

## 3. Get Your Signaling URL

1.  Wait for the deployment to finish (you will see "Live" in green).
2.  Copy the URL from the top-left corner of the dashboard.
    *   It will look like: `https://antigravity-signal.onrender.com`
3.  **Transform to WebSocket URL**: Change `https://` to `wss://`.
    *   Final URL: `wss://antigravity-signal.onrender.com`

---

## 4. Connect to AntigravityDB (Netlify)

1.  Go to your **Netlify Dashboard**.
2.  Navigate to **Site Settings** -> **Environment Variables**.
3.  Add a new variable:
    *   **Key**: `NEXT_PUBLIC_SIGNALING_SERVER`
    *   **Value**: `wss://antigravity-signal.onrender.com` (Paste your Render URL here).
4.  **Redeploy** your site on Netlify (or trigger a new build) for the changes to take effect.

---

## ⚠️ Important Note on Free Tier

*   **Spin Down**: Render's free tier "spins down" (sleeps) after 15 minutes of inactivity.
*   **Wake Up**: The first time someone tries to collaborate after a break, it might take **30-60 seconds** for the server to wake up and connect. Subsequent connections will be instant.
*   **Keep Alive**: If you need it always-on, you can upgrade to a paid instance ($7/month) or use a cron job to ping it (though Render may discourage this for free tier).
