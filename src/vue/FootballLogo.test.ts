/** @vitest-environment jsdom */
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import FootballLogo from "./FootballLogo.vue";

describe("FootballLogo (Vue)", () => {
  it("renders a hashed PNG for a known club", () => {
    const wrapper = mount(FootballLogo, {
      props: { country: "germany", club: "bayern-munchen", size: 48 },
    });
    const img = wrapper.get("img");
    expect(img.attributes("src")).toContain(
      "/germany/512x512/bayern-munchen.",
    );
    expect(img.attributes("loading")).toBe("lazy");
    expect(img.attributes("width")).toBe("48");
  });

  it("renders a placeholder when the lookup fails", () => {
    const wrapper = mount(FootballLogo, {
      props: { country: "not-a-country" },
    });
    expect(wrapper.find("img").exists()).toBe(false);
    expect(wrapper.get("span").attributes("role")).toBe("img");
  });
});

it("shows the fallback slot after an error and recovers on a new URL", async () => {
  let errors = 0;
  const wrapper = mount(FootballLogo, {
    props: { country: "DE" },
    attrs: { onError: () => errors++ },
    slots: { fallback: "Unavailable" },
  });
  await wrapper.get("img").trigger("error");
  expect(wrapper.text()).toBe("Unavailable");
  expect(errors).toBe(1);
  await wrapper.setProps({ country: "ENG" });
  expect(wrapper.get("img").attributes("src")).toContain("/england/");
  wrapper.unmount();
});
