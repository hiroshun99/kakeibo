import test from "node:test";
import assert from "node:assert/strict";
import { appRelease } from "./app-release.mjs";

test("release info uses the deployed revision and only the public summary in each language", () => {
  const release = appRelease({
    VERCEL_GIT_COMMIT_SHA: "123abcd456".repeat(4),
    VERCEL_GIT_COMMIT_MESSAGE: "更新内容\r\n\r\nbody\r\nRelease-en: Changes\r\nmore",
  });
  assert.equal(release.version, "123abcd");
  assert.equal(release.ja, "更新内容");
  assert.equal(release.en, "Changes");
  assert.equal(new Date(release.builtAt).toISOString(), release.builtAt);
});

test("missing translations fall back to the subject and invalid revisions are omitted", () => {
  const release = appRelease({
    VERCEL_GIT_COMMIT_SHA: "invalid",
    VERCEL_GIT_COMMIT_MESSAGE: "改善\n\nmore",
  });
  assert.equal(release.version, null);
  assert.equal(release.en, "改善");
});
