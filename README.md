# Splittr

**Splittr** is a travel split-the-bill app: create a trip, add people, add expenses, and see who owes whom. Pick “who you are” and settle up. Data is stored in your browser (localStorage). Built with Vite, React, and TypeScript. Works offline (PWA) and can be deployed as static files or wrapped as a native app with Capacitor.

---

## See it on your machine (run locally)

1. **Install once** (from the project folder):

   ```bash
   npm install
   ```

2. **Start the dev server**:

   ```bash
   npm run dev
   ```

3. **Open in your browser:**  
   Go to **http://localhost:5173**  
   You’ll see the app. Use the **+** button to start a journey, add people, add bills, recalculate who pays whom. Data is saved in your browser (localStorage).

4. **Stop the server:**  
   In the terminal, press **Ctrl+C**.

---

## Deploy (web)

To put the app online so anyone can use it from a URL (no App Store, no signing), use **Cloudflare Pages**:

1. **Put the code on GitHub**
   - Create a new repo on [github.com](https://github.com/new).
   - In your project folder, run:
     ```bash
     git init
     git add .
     git commit -m "Initial commit"
     git branch -M main
     git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
     git push -u origin main
     ```
   - Replace `YOUR_USERNAME` and `YOUR_REPO` with your GitHub username and repo name.

2. **Connect GitHub to Cloudflare Pages**
   - Open [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
   - Choose your GitHub account and select the **splittr** repo (or whatever you named it).
   - Click **Begin setup**.

3. **Set build settings**
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory:** leave blank
   - Click **Save and Deploy**.

4. **Wait for the first build** (about 1–2 minutes).  
   Cloudflare will give you a URL like `https://your-project.pages.dev`.  
   Open that URL to use the app on the web.

5. **Later:** Every time you push to `main` on GitHub, Cloudflare will rebuild and update the site automatically.

---

## Preview production build locally (optional)

To test the same build that Cloudflare will serve:

```bash
npm run build
npm run preview
```

Then open the URL shown (usually http://localhost:4173).

---

## Deploy (iOS / Android with Capacitor)

The web app is wrapped with [Capacitor](https://capacitorjs.com) so you can build native iOS and Android apps from the same codebase.

1. **Install and add platforms** (once):

   ```bash
   npm install
   npx cap add ios
   npx cap add android
   ```

2. **Build and sync** after any web changes:

   ```bash
   npm run build
   npm run cap:sync
   ```

   Or use the shortcuts that sync and open the native IDE:

   - **iOS:** `npm run cap:ios` (opens Xcode; requires macOS + Xcode)
   - **Android:** `npm run cap:android` (opens Android Studio)

3. **Live reload (optional):** In `capacitor.config.ts`, set `server.url` to your machine’s local IP and port (e.g. `http://192.168.1.x:5173`) and enable `cleartext: true`, then run `npm run dev`. The native app will load the dev server instead of the bundled files.

---

**Credits.** This app has been developed under the management of **Kamand Shayegan**, with code written by **Cursor LLMs**.
