/** @vitest-environment jsdom */
import { readFileSync } from "node:fs";
import ts from "typescript";
import { expect, it } from "vitest";

it("handles both cached failures and later error events per instance", () => {
  const source = readFileSync("src/astro/FootballLogo.astro", "utf8");
  const script = source.split("<script>")[1]!.split("</script>")[0]!;
  document.body.innerHTML = ["one", "two"].map(name =>
    `<img data-football-logo src="/${name}"><template data-logo-fallback><span>${name}</span></template>`
  ).join("");
  const [first, second] = document.querySelectorAll("img");
  Object.defineProperty(first, "complete", { value: true });
  Object.defineProperty(second, "complete", { value: false });
  new Function(ts.transpile(script, { target: ts.ScriptTarget.ES2022 }))();
  expect(document.body.textContent).toBe("one");
  second!.dataset.pngFallback = "/two.png";
  second!.dispatchEvent(new Event("error"));
  expect(second!.getAttribute("src")).toBe("/two.png");
  expect(second!.dataset.pngFallback).toBeUndefined();
  second!.dispatchEvent(new Event("error"));
  expect(document.body.textContent).toBe("onetwo");
  expect(document.querySelector("img")).toBeNull();
});
