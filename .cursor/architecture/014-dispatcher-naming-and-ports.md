# 014 - Dispatcher naming and ports

## Status

Accepted

## Decision

### 1) Ids

| Thing | Value |
|-------|-------|
| Gateway catalog project id | `{project}` (kebab case, the software system's slug) |
| Storage registry id (this repo) | `{project}-storage` |
| API registry id (this repo) | `{project}-api` |
| Main gateway registry id | `{project}-dispatcher` |
| Main gateway path prefix | `/api/{project}` |
| Main gateway session tables | `{project_snake}_dispatcher_sessions`, `_storage_sessions`, `_api_sessions` |

### 2) Ports (runtime, nothing fixed)

Revised 2026-12-12. Projects used to get four ports from Code Control (3200 up, kept on the software system); they still collided with ports other tools took and every change needed a delivery.

- Only the hub (3000, 3001), the main gateway (3010), the express gateway (3114, 3115) and the local scheduler (3022) have fixed ports.
- Whoever starts a process picks the next free loopback port from 3002 up (`DISPATCHER_AUTO_PORT_MIN`), skipping the fixed ones and `DISPATCHER_RESERVED_PORTS`, and passes it as `PORT`:
  - the main gateway for the project dispatcher and the dispatcher web (main gateway ADR 017; registry and `gateway_projects` spawns have `autoPort: true`), and hands the web its dispatcher's live address as `DISPATCHER_URL`;
  - the project dispatcher for storage and the API (`spawn.autoPort` in `dispatcher.services.json`, `src/services/runtime-ports/`).
- Configured URLs carry no port (`http://127.0.0.1`). While a worker runs its address carries the leased port; while it is stopped, port 0. A restarted worker gets the port it last used when that is still free (`data/workers/runtime-ports.json`).
- The API gets `STORAGE_URL` from storage's live address at spawn. If storage later restarts on another port, the dispatcher replaces the API on its next request.
- `index.ts` keeps a `PORT` passed by the parent over one in `.env` (`dotenv` runs with `override: true`). Run by hand without `PORT`, the dispatcher takes the next free port itself.
- The dispatcher web's `dev` and `start` scripts must not pass `-p`, or `PORT` is ignored.
- No port in `src/config/project.ts`, `.env.example`, the registration migration or Code Control.

### 3) Spawn folders

- Spawn `cwd` values are `{STUDIO_REPOS_ROOT}/{project}/{repo name}` on the studio, and `DISPATCHER_SPAWN_ROOTS` is `{STUDIO_REPOS_ROOT}/{project}`.
- Clone the project's repos into that folder on the studio before starting the dispatcher.

## Related

- [011 - Project dispatcher role](./011-project-dispatcher-role.md)
- Main gateway ADR 012 (worker session tables)
