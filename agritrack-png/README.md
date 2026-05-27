# AgriTrack PNG - Geospatial Portal 🌾

A modern, offline-first geospatial agricultural portal designed for co-operatives in Papua New Guinea to manage land farms, tracking livestock, deploying barcode/QR assets tags, logging crop health, and managing machinery work orders of systemic assets.

## 🚀 Professional Highlights
- **Voxel-Modern Visuals**: Custom high-contrast layout emphasizing readability, utilizing generous space, dark elements, and the dedicated **AgriTrack prLogo**.
- **Asset Registration & Maintenance**: Live depreciation monitoring, printable mechanical tags, and a localized work order ticketing ledger.
- **Offline Persistence & Synchronization**: Engineered with Firebase Firestore utilizing offline cache managers and redundant local store fallbacks.
- **Biosecurity & Field Tracking**: Paired crop stages, on-field diagnostics, and real-time operations logging.

---

## 🛠️ Local Development

### 1. Prerequisite Installations
Ensure you have **Node.js** (v18 or higher) and **npm** installed on your developer machine.

### 2. Booting the Application
Within your project's root folder, execute:

```bash
# Install package dependencies
npm install

# Spin up the local development hot-reload server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser of choice.

---

## ☁️ Deploying Online (How to get secure public URLs)

This repository is optimized as a Single Page Application (SPA), meaning it compiles into plain, ultra-fast HTML, CSS, and JS. You can host it completely for free.

### Option A: Hosting with Vercel (Recommended & Easiest)
Deploying via Vercel will give you a production-ready link in under 2 minutes:

1. Create a free account at [Vercel](https://vercel.com).
2. Connect your **GitHub Account** to Vercel.
3. Click **"Add New"** > **"Project"** inside Vercel Dashboard.
4. Import your `AgriTrack` repository.
5. Vercel will auto-detect **Vite** as your framework:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. Click **Deploy**. Vercel will bundle the portal and supply you with a dynamic `.vercel.app` URL to present directly to your team!

### Option B: Hosting with GitHub Pages
Since we updated `vite.config.ts` to utilize path relative-bindings (`base: './'`), this application is fully compatible with GitHub Pages:

1. Push this project to a new public GitHub repository.
2. In the GitHub repository, navigate to **Settings** > **Pages**.
3. Under **Build and deployment**, select **"Deploy from a branch"**.
4. Set the Source Branch to `gh-pages` or use a simplified workflow such as the `gh-pages` npm deployment utility:
   ```bash
   # Install deployment helper
   npm install -D gh-pages
   
   # Add deployment script inside your package.json scripts list:
   # "predeploy": "npm run build",
   # "deploy": "gh-pages -d dist"
   
   # Execute deployment to GitHub Pages branch
   npm run deploy
   ```
5. Your app will spin up live on `https://<your-username>.github.io/<your-repository>/`!

---

## 🛡️ Enterprise Security

All activities, on-field inspections, and asset registers are fully sub-synced and audited. The portal is bounded by Firebase Firestore robust authorization guards (`firestore.rules`) and supports guest credentials for immediate sandboxed evaluations.
