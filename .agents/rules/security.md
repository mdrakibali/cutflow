# Security and environment

- Treat every `EXPO_PUBLIC_*` value as public bundle content. `EXPO_PUBLIC_API_URL` is a service origin. Use HTTPS for deployed endpoints.
- Commit only safe examples. Keep real `.env*` and `.dev.vars*` files ignored. Put future deployed secrets in Cloudflare's secret management and default local development to simulated bindings.
- Keep credentials, user media, request bodies, query strings, and signed URLs out of logs. Treat CORS as a browser policy. Apply authorization explicitly when protected endpoints are approved.
- Define retention, consent, deletion, and provider access before shipping any feature that stores or submits user media.
