# HYPHA · TKT, Inc

The HYPHA website: one continuous walk through a 3D forest floor, with the console, vision, results and contact sections along the path.

A static site with no build step:

- `index.html` is the page and its component logic.
- `hypha-floor.js` draws the 3D forest.
- `hypha-data.js` holds the shared copy and the contact-form handler.
- `support.js` is the runtime that renders the page.

React, three.js and the fonts load from public CDNs.

Run it locally with any static server, for example:

```
python -m http.server 8766
```

The contact form opens the visitor's email app, addressed to info@tktconnect.net.
