# hooked extension template

A starting point for a [hooked](https://github.com/hookedlabs/hooked) extension that lives in its
own repository. hooked installs it from git and loads it with no restart.

The template is a small working extension, Example. It has:

- a page in the desktop app, drawn from a declarative view (`server/view.js`),
- a setting (`settings.json`),
- a tool for the sessions hooked drives (`tools.cjs`),
- an action in the session menu (`extension.json`, `contributes.sessionMenu`),
- background work that starts and stops with the extension (`server/index.js`).

## Create your extension

1. Click **Use this template** on GitHub, and create the repository in `hookedlabs` (or anywhere).
2. Clone it, then rename the extension:

   ```bash
   node scripts/rename.mjs my-extension "My extension"
   ```

3. Run the tests:

   ```bash
   npm test
   ```

4. Load it into a real hooked. `HOOKED_CHECKOUT` is a clone of `hookedlabs/hooked` with its
   dependencies installed (`npm ci`). The check uses temporary folders only:

   ```bash
   HOOKED_CHECKOUT=../hooked npm run check
   ```

5. Replace the notes with what your extension does, in the README for users and in `AGENTS.md`
   for whoever changes it.

## Install it in hooked

In hooked, open Settings, then Extensions, then Install from git. Type the repository URL. Add
`#branch` to install another branch than `main`. hooked shows the commit it installed.

While you develop, link the folder instead. hooked then reloads it on demand:

```bash
ln -s "$PWD" ~/.claude/hooked/extensions/my-extension
curl -X POST localhost:4123/api/extensions/reload -H 'Content-Type: application/json' -d '{"id":"my-extension"}'
```

The folder name must be the extension id.

## Files

| File | What it is |
|---|---|
| `extension.json` | The manifest: id, label, version, `api: 1`, page, contributions |
| `api.js` | The routes, under `/api/<id>` |
| `server/index.js` | The lifecycle: `start`, `stop`, `available` (all optional) |
| `server/view.js` | The desktop page as a tree of nodes |
| `settings.json` | The settings the extension adds to hooked's settings |
| `tools.cjs` | Tools for the sessions hooked drives |
| `lib/` | Pure logic, tested with `node --test` |
| `test/` | Tests. hooked does not load this folder |
| `scripts/check.mjs` | Loads the extension into a real hooked and calls its routes |

The full contract is in hooked's [docs/extensions.md](https://github.com/hookedlabs/hooked/blob/main/docs/extensions.md).

## Rules

The rules every extension follows are in [AGENTS.md](AGENTS.md). It comes with the template, so your
repository has it too: keep its common block as it is, and fill its last two sections with what is
specific to your extension.

## CI

`.github/workflows/ci.yml` runs the tests, then loads the extension into hooked's `main` branch.
It also runs every Monday, so a change in hooked that breaks the extension shows up even when
the extension does not change.
