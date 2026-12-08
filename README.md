# Office locator

A one-page form where colleagues enter their **postcode and city**. Each entry is
geocoded (OpenStreetMap Nominatim) and pinned on a map. The page then works out:

- the **best spot**: the geometric median, which is the point with the lowest average distance to everyone
- the **suggested area** (pink): anywhere the average distance is at most 5% worse than at the best spot
- **average, median, closest and farthest** straight-line distance, plus a distribution chart

Nobody needs an account to fill it in.

## Setup: shared storage (about 3 minutes)

GitHub Pages only serves files, so the answers go to a Google Sheet that you own.

1. On a computer, open https://script.google.com and click **New project**.
2. Delete the sample code, paste in [`apps-script.gs`](apps-script.gs), and save.
3. In the function menu at the top, choose **setup** and click **Run**. Authorise it when asked.
   This creates the "Office locator responses" sheet in your Google Drive. Its link appears in the log.
4. Click **Deploy → New deployment**, choose the type **Web app**, and set Execute as **Me** and
   Who has access **Anyone**. Click Deploy and copy the **Web app URL** (it ends in `/exec`).
5. Paste that URL into `endpoint` in [`config.js`](config.js) and commit.

Until then the page runs in demo mode, where entries are saved only in your own browser.

## Privacy

- The sheet holds name (optional), postcode, city, country and coordinates. Only you can open it.
- The public page and the API return only rounded coordinates and the postcode area. They never return names.
- Postcode lookups go to OpenStreetMap's Nominatim service.
