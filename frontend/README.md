# CareerFlow CRM 🧭

Enterprise-grade Job Application CRM & Career Copilot with pipeline tracking, AI resume customization, voice mock interview coaching, and Cloud Firestore synchronization.

---

## 🚨 Understanding & Fixing the Google Cloud Run Error

If you encountered a deployment failure on Google Cloud Run, it was almost certainly this common error:

```
Container failed to start and listen on the port defined by the PORT environment variable (PORT: 8080).
```

### Why did that happen?
1. **Wrong host binding**: Development servers bind to `127.0.0.1` (localhost). Cloud Run containers **require** servers to bind to `0.0.0.0`.
2. **Hardcoded port**: Cloud Run dynamically injects `process.env.PORT` (usually `8080`). If an app listens on port 3000 or 5173, the health checker times out.
3. **MIME type errors with `.tsx` files**: Browsers require files loaded via native ESM `<script type="module">` to have `Content-Type: application/javascript`. Without a proper server, they fail with MIME-type rejections.

### The Fix (Already Included in this Codebase)
We have added:
- **`server.js`**: A zero-dependency production HTTP server that automatically reads `process.env.PORT` (default 8080), listens on `0.0.0.0`, serves all files with strict web MIME types, handles SPA routing, and responds instantly to `/healthz` health checks.
- **`Dockerfile`**: A lightweight Node.js 20 container image ready for 1-click Cloud Run builds.
- **`package.json`**: `"start": "node server.js"`.

---

## 🚀 Option 1: Deploy Directly to Google Cloud Run (Recommended)

From your terminal in this repository folder:

### Step 1: Login and configure Google Cloud
```bash
# Login to your Google Cloud account
gcloud auth login

# Set your project ID (matches your Firebase project)
gcloud config set project careerflow-crm
```

### Step 2: Deploy to Cloud Run with 1 command
Run the standard Google Cloud source deploy command:
```bash
gcloud run deploy careerflow-crm \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080
```

Google Cloud will automatically:
1. Upload your code to Google Cloud Build.
2. Build the container using the provided `Dockerfile`.
3. Deploy to Cloud Run on `0.0.0.0:8080`.
4. Output your live secure public URL: `https://careerflow-crm-xxxxxxxxxx-uc.a.run.app`.

---

## ⚡ Option 2: Deploy via Firebase Hosting (Simplest & Fastest)

Because your project is already linked to Firebase (`careerflow-crm`), you can also deploy it to Firebase Hosting in seconds:

1. Install the Firebase CLI (if not installed):
   ```bash
   npm install -g firebase-tools
   ```
2. Login to Firebase:
   ```bash
   firebase login
   ```
3. Initialize hosting (select your existing `careerflow-crm` project):
   ```bash
   firebase init hosting
   ```
   - *What do you want to use as your public directory?* Press Enter (`.`)
   - *Configure as a single-page app (rewrite all urls to /index.html)?* Type `y`
   - *Set up automatic builds with GitHub?* Type `n`
4. Deploy:
   ```bash
   firebase deploy --only hosting
   ```
5. Your app goes live at: `https://careerflow-crm.web.app`

---

## 🧪 Local Verification Before Deployment

To verify that your Cloud Run server works locally before deploying:

```bash
# Start the production server
npm start
```
Open **`http://localhost:8080`** in your browser. You will see the entire CareerFlow CRM running smoothly.
