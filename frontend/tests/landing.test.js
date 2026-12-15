import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { createServer } from "vite";

test("public pages render their shared navigation and footer", async () => {
  globalThis.document = { documentElement: { getAttribute: () => "light" } };
  const vite = await createServer({
    server: { middlewareMode: true, ws: false, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { default: LandingPage, SupportPage } = await vite.ssrLoadModule(
      "/src/features/homepage/LandingPage.jsx"
    );
    for (const [location, Page] of [["/", LandingPage], ["/support", SupportPage]]) {
      const html = renderToString(createElement(StaticRouter, { location }, createElement(Page)));
      assert.match(html, /edubits-squirrel\.svg/);
      assert.match(html, /Edubits Team/);
    }
  } finally {
    delete globalThis.document;
    await vite.close();
  }
});
