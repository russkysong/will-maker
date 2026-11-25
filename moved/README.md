# Old-address page (will-maker.pages.dev)

Deployed to the legacy Cloudflare Pages project `will-maker` so the old address keeps working:

```bash
npx wrangler pages deploy moved --project-name will-maker --branch main
```

Every path serves `index.html`. Visitors with no saved work are sent straight to the same path on
contractdrafter.pages.dev. Visitors whose browser holds saved work at the old address (autosave or
named matters) can download it as project files first, since browser storage does not move between
addresses.
