<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Coding conventions

- Define every function, including React components, as an arrow function.
- Avoid immediately invoked function expressions (IIFEs).
- Use `clsx` for conditional class names instead of inline conditional expressions.
- Define component props with an `interface` when the props definition lives in the component file. Use a `type` alias for definitions in a `types` directory.
- Name every React component props type with the `Props` suffix (for example, `ButtonProps`).
- Prefix creation functions with `create`, transformation or update functions with `update`, and value-returning functions with `get`.
- Prefix event handlers with `handle` followed by the event name (for example, `handleSubmit`).
- Define only one React component per component file. Extract additional components into separate files.
