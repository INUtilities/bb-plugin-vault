import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeStandaloneDisplayMath } from "./display-math.ts";

test("only promotes standalone math outside existing Markdown structures", () => {
  const markdown = [
    "A **bold $$x$$** and [a $$y$$ link](https://example.test).",
    "~~Before\n$$x$$\nAfter~~",
    "`Before\n$$x$$\nAfter`",
    "  ~~~~txt\n~~~\n$$x$$\n  ~~~~",
    "    $$x$$",
    "> $$x$$",
    "- Before\n  $$x$$",
    "| Example |\n| --- |\n$$x$$",
    "<div>\n$$x$$\n</div>",
    "$$\nq\n$$",
  ].join("\n\n");

  assert.equal(
    normalizeStandaloneDisplayMath(`${markdown}\n\n  $$  z^2  $$\n`),
    `${markdown}\n\n  $$\n  z^2\n  $$\n`,
  );
});
