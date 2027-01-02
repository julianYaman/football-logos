/** @vitest-environment jsdom */
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { FootballLogo } from "./FootballLogo.js";

it("handles an error once and recovers when the URL changes", () => {
  const host = document.createElement("div");
  const root = createRoot(host);
  const onError = vi.fn();
  const render = (country: string) => flushSync(() =>
    root.render(<FootballLogo country={country} fallback="Unavailable" onError={onError} />));
  render("DE");
  flushSync(() => host.querySelector("img")!.dispatchEvent(new Event("error")));
  expect(host.querySelector("img")?.src).toContain("/512x512/");
  expect(onError).not.toHaveBeenCalled();
  flushSync(() => host.querySelector("img")!.dispatchEvent(new Event("error")));
  expect(host.textContent).toBe("Unavailable");
  expect(onError).toHaveBeenCalledTimes(1);
  render("ENG");
  expect(host.querySelector("img")?.src).toContain("/england/");
  root.unmount();
});
