/** @vitest-environment jsdom */
import { mount, unmount } from "svelte";
import { describe, expect, it } from "vitest";
import FootballLogo from "./FootballLogo.svelte";

describe("FootballLogo (Svelte)", () => {
  it("renders a hashed SVG for a known club", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const app = mount(FootballLogo, {
      target: host,
      props: { country: "germany", club: "bayern-munchen", size: 48 },
    });
    const img = host.querySelector("img");
    expect(img?.getAttribute("src")).toContain(
      "/germany/bayern-munchen.",
    );
    expect(img?.getAttribute("loading")).toBe("lazy");
    unmount(app);
    host.remove();
  });

  it("renders a placeholder when the lookup fails", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const app = mount(FootballLogo, {
      target: host,
      props: { country: "not-a-country" },
    });
    expect(host.querySelector("img")).toBeNull();
    expect(host.querySelector("span")?.getAttribute("role")).toBe("img");
    unmount(app);
    host.remove();
  });
});

it("recovers after a failed image when the country changes", async () => {
  const { tick } = await import("svelte");
  const { fromStore, writable } = await import("svelte/store");
  const country = writable("DE");
  const state = fromStore(country);
  const target = document.createElement("div");
  let errors = 0;
  const app = mount(FootballLogo, {
    target,
    props: { get country() { return state.current; }, onerror: () => errors++ },
  });
  target.querySelector("img")!.dispatchEvent(new Event("error"));
  await tick();
  expect(target.querySelector("img")?.src).toContain("/512x512/");
  expect(errors).toBe(0);
  target.querySelector("img")!.dispatchEvent(new Event("error"));
  await tick();
  expect(target.querySelector("img")).toBeNull();
  expect(target.querySelector("span")?.getAttribute("aria-label")).toContain("Bundesliga");
  expect(errors).toBe(1);
  country.set("ENG");
  await tick();
  expect(target.querySelector("img")?.src).toContain("/england/");
  await unmount(app);
});
