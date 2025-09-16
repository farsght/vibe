Use this tool to generate and write code files locally under the repository's `projects/` directory. It leverages an LLM to create file contents based on the current conversation context and user intent, then writes them directly to the local filesystem.

Files are written under `projects/{projectName}/...` using the provided relative paths.

When to use (preferred for scaffolding):
- You want to scaffold a local Next.js (or other) project in the repo
- You want artifacts persisted locally instead of inside a remote Sandbox

Input rules:
- `projectName` is required and determines the subfolder under `projects/`
- `paths` are file paths relative to that project directory

Output behavior:
- Streams progress updates listing paths being generated and written
- Does NOT affect the Sandbox file explorer

Examples:
<example>
User: Scaffold a new Next.js app called "blog-starter" locally.
Assistant:
1) Use Generate Local Files with `projectName: "blog-starter"` and paths like `package.json`, `next.config.mjs`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`.
2) Create `.env.local` in `projects/blog-starter` when Redis or Postgres are required using the provided demo env vars.
</example>


