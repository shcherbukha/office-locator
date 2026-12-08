# Office locator

A one-page form where colleagues enter their **postcode and city**. Each entry is
geocoded (OpenStreetMap Nominatim) and pinned on a map. The page then works out:

- the **best spot**: the geometric median, which is the point with the lowest average distance to everyone
- the **suggested area** (pink): anywhere the average distance is at most 5% worse than at the best spot
- **average, median, closest and farthest** straight-line distance, plus a distribution chart

Nobody needs an account to fill it in.

## Setup: shared storage (about 3 minutes)

GitHub Pages only serves files, so the answers go to a Google Sheet that you own.

1. Create a new Google Sheet, for example "Office locator responses".
2. Go to **Extensions → Apps Script**, delete the sample code, and paste in [`apps-script.gs`](apps-script.gs). Save.
3. Click **Deploy → New deployment**, choose the type **Web app**, and set:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click Deploy and authorise it. Copy the **Web app URL** (it ends in `/exec`).
5. Paste that URL into `endpoint` in [`config.js`](config.js) and commit.

Until then the page runs in demo mode, where entries are saved only in your own browser.

## Privacy

- The sheet holds name (optional), postcode, city, country and coordinates. Only you can open it.
- The public page and the API return only rounded coordinates and the postcode area. They never return names.
- Postcode lookups go to OpenStreetMap's Nominatim service.
