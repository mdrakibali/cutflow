# Coding standards

- Use kebab-case paths, PascalCase components and types, camelCase functions and variables, and UPPER_SNAKE_CASE constants. Keep Expo Router filenames as required by the framework.
- Use `use-*.ts` for hooks and descriptive suffixes such as `*.routes.ts`, `*.contract.ts`, `*.middleware.ts`, and `*.type.ts` where they identify a file's role.
- Keep TypeScript strict. Prefer explicit type imports and narrow `unknown` values at IO boundaries. Use named exports except for framework entry points and tool configs.
- Use the mobile `@/` alias for cross-directory imports inside the app. Declare cross-workspace dependencies in the consumer's manifest and import the public package.
- Limit manually maintained JavaScript, TypeScript, and CSS source files to 250 physical lines, including comments and blank lines. Generated files, dependency lockfiles and third-party artifacts are excluded. Split by responsibility and retain normal formatting.
- Run the root architecture, ESLint and Prettier checks. Keep modules focused and use existing abstractions when they fit the behavior.
