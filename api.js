/*
 * The extension's routes, under /api/example. Each key is a path below that prefix ('' is the
 * prefix itself), each value maps HTTP methods to handlers. `ctx` is hooked's API for extensions
 * (hooked server/ext/context.js): ctx.json, ctx.fail, ctx.readJson, ctx.settings, ctx.hookedDir…
 *   GET  /api/example        the notes, as JSON (what the tool reads)
 *   GET  /api/example/view   the desktop page (server/view.js)
 *   POST /api/example/view   the page's buttons and form
 *   POST /api/example/note   the session menu action: a note pointing to that session
 */
import { createStore } from './server/store.js';
import { pageView, pageAction } from './server/view.js';
import { addNote } from './lib/notes.js';

export default (ctx) => {
  const store = createStore(ctx.hookedDir);
  const greeting = () => ctx.settings()['example.greeting'] || 'Hello from an extension';
  return {
    '': {
      GET: () => ctx.json({ notes: store.read() }),
    },
    view: {
      GET: () => ctx.json(pageView({ notes: store.read(), greeting: greeting() })),
      POST: async (request) => {
        try {
          return ctx.json(pageAction(await ctx.readJson(request), store));
        } catch (e) {
          return ctx.json({ error: e.message || String(e) }, { status: e.code || 500 });
        }
      },
    },
    note: {
      POST: async (request) => {
        const { sessionId } = (await ctx.readJson(request)) || {};
        const notes = addNote(store.read(), `Note on session ${String(sessionId || '').slice(0, 8)}`);
        notes[0].session = sessionId || null;
        store.write(notes);
        return ctx.json({ flash: 'Note added', open: { page: 'example' } });
      },
    },
  };
};
