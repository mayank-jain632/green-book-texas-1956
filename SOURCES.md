# Sources (facts only)

What each source is and what it contributed to this project. Original links checked on 2026-11-17; added links checked on 2026-12-05.

## The Negro Travelers' Green Book, Fall 1956
- **What it is.** An annual travel guide for Black motorists. The cover image confirms "Fall 1956"; the OCR of the surrounding cover text is partly garbled.
- **Where.** NYPL Digital Collections, Schomburg Center for Research in Black Culture: https://digitalcollections.nypl.org/items/9d4e7020-83b9-0132-4aed-58d385a7b928
- **Data.** NYPL public domain text and OCR: https://github.com/NYPL-publicdomain/greenbooks (CC0 / no known US copyright restrictions per the repository).
- **Used for.** The Texas section: 98 listings in 24 towns on page images 5206271 to 5206274 (printed pages 60 to 63). Lodging and restaurants only.
- **Per-page images.** https://images.nypl.org/index.php?id=5206271 (and 5206272, 5206273, 5206274).
- **Page-image check.** A second review on 2026-12-05 compared the printed page images (cover and printed pages 60 to 63) against all 98 entries. The original print contains the typos "Avalon Restauranut," "Hourist Home," and "Corpus Christie." The app uses normalized forms, recorded in `DATA_NOTES.md`.
- **Not used.** The repository's `geojson/` folder only contains the 1947 edition.

## Tougaloo College Sundown Towns Database
- **What it is.** A crowdsourced registry of historical sundown towns, entered by James W. Loewen, Stephen Berrey and students, hosted by Tougaloo College. Its own usage page says it "is and will always be incomplete". Site: https://justice.tougaloo.edu/
- **Usage page.** https://justice.tougaloo.edu/sundown-towns/using-the-sundown-towns-database/
- **Rights.** Footer: content is copyrighted by James W. Loewen and heirs. robots.txt allows all agents.
- **Definition used by the database.** A sundown town is an entire community (or county) that for decades was "all white" on purpose; it does not require a formal ordinance (usage page).
- **Used for.** 19 Texas entries (links in `data/sundown_texas_entries.csv`), recorded as: the entry's own labels for "Sundown Town in the Past?", ordinance, sign and method of exclusion; a one-line paraphrase; the evidence period as stated; whether a documentary source is cited; a link. Texas entry count: 107 in the public sitemaps.
- **Contact.** https://justice.tougaloo.edu/contact/

## James W. Loewen
- Began researching sundown towns in 1999 and published *Sundown Towns* in 2005 (later updated). Sources: https://capitalbnews.org/sundown-towns-research-racism/ and https://www.georgiaencyclopedia.org/articles/history-archaeology/sundown-towns/
- **Book.** *Sundown Towns: A Hidden Dimension of American Racism* (The New Press, 2005): https://books.google.com/books/about/Sundown_Towns.html?id=A2yR3-OaTMAC
- **Period.** Secondary summaries of Loewen's work place most sundown towns between 1890 and 1940. A page number in his book has not yet been checked: https://www.christinesleeter.org/critical-family-history-and-sundown-towns

## Victor H. Green and publication history
- Green was a Harlem postal carrier who began publishing the guide in 1936. He died in 1960; others continued it through a 1966/1967 edition: https://community.village.virginia.edu/greenbooks/content/issue-content

## Texas Historical Commission
- **African American Travel Guide Survey Project.** Documents Texas sites in historical travel guides and explains the range of businesses and services listed: https://thc.texas.gov/learn/historic-resources-survey/african-american-travel-guide-survey-project
- **Texas context.** The Texas Historical Commission's National Register of Historic Places registration form for the Limerick-Frazier House describes legal segregation and exclusion from most restaurants and hotels: https://atlas.thc.texas.gov/NR/pdfs/05000238/05000238.pdf#page=10

## Martin Luther King Jr.
- **"Letter from Birmingham Jail" (1963).** King describes sleeping in a car during cross-country travel because a motel would not accept him: https://law2.umkc.edu/Faculty/Projects/FTrials/conlaw/mlkjail.html

## Geocoding, routing and map data
- **US Census Geocoder** (Public_AR_Current benchmark), no key: https://geocoding.geo.census.gov/geocoder/ . Matches reflect today's street grid.
- **Nominatim** (OpenStreetMap), town centers; 1 request per second with a descriptive User-Agent: https://nominatim.org/
- **OSRM public demo server**, route geometry; one request per route: https://router.project-osrm.org/ . Geometry follows today's roads.
- **OpenStreetMap** map data, © OpenStreetMap contributors: https://www.openstreetmap.org/copyright
- **OpenStreetMap France** `osmfr` raster tiles and usage policy: https://www.openstreetmap.fr/usage/
- **U.S. Census Bureau cartographic state boundaries**, simplified in `us-atlas` from the 2017 edition: https://github.com/topojson/us-atlas . Used for the modern state outline overlay.

## What each layer can and cannot support
- Green Book listings show that a business was listed in the Fall 1956 Texas section. They do not show how a business treated any traveler.
- Sundown entries show what the database records and how it labels the evidence. Evidence periods vary and often are not 1956.
- Neither layer can show where a traveler in 1956 would have met danger or help.
