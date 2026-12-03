# HYPHA site concepts · TKT, Inc

Interactive design directions for the TKT, Inc / HYPHA website. `index.html` links to every concept.

A static site with no build step. `hypha-data.js` holds the shared copy and the contact-form handler, and `support.js` is the runtime that renders the pages. React, three.js and the fonts load from public CDNs.

Run it locally with any static server, for example:

```
python -m http.server 8766
```

The contact forms open the visitor's email app, addressed to info@tktconnect.net.
