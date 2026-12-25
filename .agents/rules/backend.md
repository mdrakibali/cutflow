# Backend

- Mount versioned Hono routes in `src/app.ts`. Keep the Worker entry in `src/index.ts`. Use Web APIs supported by Workers and obtain runtime configuration from bindings.
- Validate untrusted params, query, and body at the route boundary. Choose a validator based on the approved feature and normalize invalid input to a typed JSON 400. Validate the contract before calling a module service.
- Return stable error codes and safe messages. Use the generated request ID for correlation. Add a contract and a test when introducing an expected error status.
- Emit object logs with event name, request ID, status and duration when applicable. Use low-cardinality event names and allowlist fields. Keep bodies, query strings, and credentials out of logs.
- Development CORS uses exact browser origins and the `development` mode. Decide production browser access separately when a browser client is in scope.
