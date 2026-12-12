# TOS Tier Studio
 
[Open TOS Tier Studio](https://3fe0d0.github.io/tos-tier-list/)

An unofficial fan-made tier list editor for Tower of Saviors. Drag cards into tiers, filter the library and export your board as a PNG. Each browser saves its own board.


Extract the entire folder and open index.html in a modern browser. No installation or build step is required. For local HTTP testing, run `python -m http.server 5500 --bind 127.0.0.1` in this folder and visit http://127.0.0.1:5500/.

## Using the library

Search by English name, ID or an available alias. Select multiple Attribute, Race, Rarity and Collaboration buttons. Rarity runs from 1 to 8 stars. Cards tagged Crossover or 合作 in TOS Gallery count as Collab. Non-Collab means neither tag was present. Year comes from the gallery version release date. Selecting a year resets the Version list to that year. Use the arrow to reverse ID, Attribute, Race, Rarity or Name sorting. Click a card to see its details before picking a tier. Cards match any selected attribute and any selected race, together with one optional Version. For example, Water and Fire with Human and Elf includes both races in either element. Tap a button again to deselect it. All clears just that group. Reset filters clears the search, sorting and all three filters. Ranked cards stay hidden until you remove them from the board. Uploaded images have no gallery metadata.

Version uses the TOS Gallery group-to-version mapping. The snapshot has 4,409 cards across 146 known version IDs and 72 cards marked Unlisted, including Date A Live. The gallery has not assigned these cards a version. Versions are sorted by numeric identifier, newest first.

## Editing

- index.html contains the controls and page structure.
- styles.css controls colors, typography and mobile layout.
- config.js defines the initial title, date and tiers. Set each ids array to [] for an empty board. Use Help and Load DATE A LIVE example to apply a changed default board. This replaces your current board.
- app.js contains the filter logic, drag and drop, local storage and PNG export. The attributes and races objects map numeric IDs to their labels. The Version menu is generated from the card data.
- characters.js contains one row per card, with ID, English name, race ID, attribute ID, search aliases, image override, version ID, rarity, collaboration flag and release year.
- assets/cards*.js hold WebP images encoded as Base64. To add a card, insert a unique row such as `[900001, "My Card", 1, 1, "Example", "", "Unlisted", 6, false, "Unlisted"],` inside db and add `cards[900001] = "BASE64_WEBP_DATA";` after the array. Replace the placeholder with WebP Base64 without the data URL prefix.

Deploy the complete folder to any static host. Local edits do not update a hosted copy automatically. Saved boards and personal uploads stay in browser storage and are excluded from this archive.

Data and card art from https://gallery.tosgame.com/#/ belong to their respective owners. Check permissions before redistributing. See assets for the Kanit and Anton font licenses.
