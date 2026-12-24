# Keeply

[Open Keeply](https://sharjicodes.github.io/keeply/) · [Skip to the dashboard](https://sharjicodes.github.io/keeply/#dashboard)

![Keeply](public/social.png)

Save links, images and notes. Organize them in collections, mark favorites, and set dates to revisit them. Use the landing page tour with sample content, then click Open dashboard. Press Escape during takeoff to skip it. Reduced motion is supported.

## Your library

- Press / to search. Active saves are searched across collections. Archive has its own search.
- Move a card by dragging it to a collection in the sidebar, or change its collection in Edit.
- Add tags manually or leave them blank for keyword suggestions. Due dates appear on the dashboard. There are no background notifications.
- Choose a collection and select Share collection to download a standalone HTML snapshot. Review its contents before sending. The copy contains active saves, including uploaded images. Built-in sample art stays in Keeply.
- Use your avatar to remove examples, export a JSON backup, or restore a backup. Guest saves are held in browser localStorage on this origin. Browser storage is limited and unencrypted. Clearing site data removes local saves. Keep backups and original photos. Use a separate browser profile on shared devices.
- The app caches its interface for offline use after the first online visit. Opening websites requires connectivity.

## Chrome extension

Download this repository and unzip it. Open chrome://extensions, enable Developer mode and choose Load unpacked. Select the extension folder. On an ordinary website, select Save to Keeply. Review the title, description and link in the web app and press Save. The optional cover captures the visible tab. Use only on pages you are comfortable sharing with the Keeply site. The extension passes data through a URL fragment that the app removes on load. Avoid sensitive pages.

## Development

Use Node 24 and npm. Run npm ci, then npm run dev. For production run npm run build and npm run preview -- --host 127.0.0.1 --port 4173. With Chrome installed and the preview running, run npm test and node features.mjs. Both use temporary browser profiles.

Deploy the contents of dist to the root of the gh-pages branch. Update canonical links, preview image URL, and extension target before using another host.

## Optional Google account sync

The default build uses guest storage. Use a dedicated Firebase project with Google authentication, the deployed site hostname in authorized domains, and a default Firestore database. Publish firestore.rules before enabling accounts. Set VITE_FIREBASE_CONFIG in .env.local to the public web config as compact JSON and rebuild. Never include service credentials. Verify that unauthenticated requests and requests for another account are denied before public use.

Settings offers manual transfers when configured. Sign-in is held in memory for the tab. Upload replaces the private cloud copy, and restore replaces the browser library. Concurrent cloud changes block outdated uploads. Export a backup first. Copies are limited to 900 KB. Signing out leaves local saves on the device.

## Credits

The original pilot and landscape use SVG, CSS and the Web Animations API. The [Unsplash](https://unsplash.com/license) image sources are listed in photos.txt. Fonts are DM Sans and Instrument Serif via Fontsource. Icons by Lucide.
