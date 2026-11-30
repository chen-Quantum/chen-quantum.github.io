import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire, stripTypeScriptTypes } from "node:module";
import path from "node:path";
import test from "node:test";

const require = createRequire(path.resolve(process.env.PORTAL_QA_ROOT || ".", "package.json"));
const { JSDOM } = require("jsdom");

test("recording pages defer YouTube and restore keyboard focus after removing a player", () => {
  const component = readFileSync("src/components/LiteYouTube.astro", "utf8");
  const script = component.match(/<script>([\s\S]*?)<\/script>/)[1];
  const pages = ["teaching", "teaching/linear-algebra", "teaching/playlists"];
  for (const page of pages) {
    const dom = new JSDOM(readFileSync(`dist/${page}/index.html`, "utf8"), {
      url: `https://chengadi.science/${page}/`, runScripts: "outside-only"
    });
    const { document } = dom.window;
    for (const resource of document.querySelectorAll("[src], [srcset], link[href]")) {
      const address = resource.getAttribute("src") || resource.getAttribute("srcset") || resource.getAttribute("href");
      assert.doesNotMatch(address, /(?:ytimg\.com|youtube(?:-nocookie)?\.com|fonts\.(?:googleapis|gstatic)\.com)/i, page);
    }
    dom.window.eval(stripTypeScriptTypes(script, { mode: "transform" }));
    const play = document.querySelector(".lite-yt-trigger");
    assert.ok(play, page);
    const player = play.parentElement;
    const remove = player.nextElementSibling;
    play.click();
    const frame = player.querySelector("iframe");
    assert.equal(new URL(frame.src).hostname, "www.youtube-nocookie.com");
    assert.ok(frame.title.trim());
    assert.equal(document.activeElement, remove);
    assert.equal(document.querySelectorAll(".lite-yt iframe").length, 1);
    remove.click();
    assert.equal(document.querySelectorAll(".lite-yt iframe").length, 0);
    assert.equal(document.activeElement, play);
    assert.ok(remove.hidden);
    dom.window.close();
  }
});
