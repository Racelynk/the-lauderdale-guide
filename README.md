# The Lauderdale Guide — GitHub Pages starter

A static website built with HTML, CSS, and vanilla JavaScript. It can be hosted on GitHub Pages without a paid hosting plan or AI API.

## Preview locally
1. Download and unzip the project.
2. Open `index.html` in a browser.

## Publish with GitHub Pages
1. Sign in to GitHub and create a new public repository named `the-lauderdale-guide`.
2. Upload the contents of this folder to the repository's root (not the ZIP file itself).
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. GitHub will provide the published website address after deployment completes.

If you later connect a custom domain, add it in the Pages settings and follow GitHub's DNS instructions at your domain registrar. Do not configure DNS until you have registered and confirmed ownership of the domain.

## Add or edit places
Edit `places.js`. Each place uses this structure:

```js
{
  id: "unique-short-id",
  name: "Place name",
  category: "beaches", // beaches, eat-drink, things-to-do, nightlife
  area: "Beachfront", // Beachfront, Las Olas, Downtown, Flagler Village
  kind: "Restaurant", // e.g. Restaurant, Beach, Attraction, Area overview
  description: "A short, factual description.",
  whyGo: "Who might enjoy it and why.",
  practicalTip: "A useful detail visitors should verify.",
  firsthandReviewed: false, // true only after a personal visit/review
  status: "published" // use "draft" to hide it from the public directory
}
```

The map uses Leaflet and OpenStreetMap tiles loaded from public CDNs. An internet connection is required for map tiles. The current entries are area overviews, not claims of personal visits or endorsements. Do not mark a listing as firsthand reviewed unless it has actually been visited and reviewed.

## Current features
- Responsive homepage and mobile navigation
- Searchable directory
- Category and neighborhood filters
- Place detail pop-up with practical information and map-search link
- Side-by-side interactive OpenStreetMap map and searchable place directory
- Map pins update when visitors filter the directory
- “Show on map” action on each listing
- Separate editable content file (`places.js`)
- Draft/published status field

## Important limitations
GitHub Pages only serves static files. It does not provide a private admin dashboard, database, server-side forms, or secure secret storage. The current content file is public, so never put passwords, API keys, private customer details, or other secrets in it. A future admin workflow will require a backend or a content-management service.

Before launch, verify business names, locations, current hours, pricing, accessibility, parking, links, photo permissions, and legal requirements. Add a privacy notice before enabling analytics, newsletter collection, or affiliate tracking.


## Update the live GitHub Pages site
1. Unzip the updated project ZIP.
2. Open your existing GitHub repository (`racelynk/the-lauderdale-guide`).
3. Choose **Add file → Upload files**.
4. Open the extracted `the-lauderdale-guide` folder and select all files and folders inside it.
5. Drag them into the upload area. GitHub should show that existing files will be updated and any new files added.
6. Scroll down, leave the commit message or use `Add interactive map and directory layout`, then click **Commit changes**.
7. Wait for the GitHub Pages deployment to finish successfully. Refresh the live site with **Ctrl + Shift + R**.

Upload the contents of the project folder, not the outer ZIP file and not an extra enclosing folder. The `index.html` file must remain at the repository root.
