// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { SettingsForm } from "../src/features/compression/components/settings-form";
import {
  DEFAULT_SETTINGS,
  PREVIEW_CAPABILITIES,
} from "../src/features/compression/lib/settings";
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
afterEach(cleanup);
describe("accessible settings", () => {
  it("exposes custom dimensions and communicates invalid input", () => {
    const change = vi.fn();
    render(
      <SettingsForm
        id="test"
        value={{
          ...DEFAULT_SETTINGS,
          resize: { ...DEFAULT_SETTINGS.resize, mode: "custom" },
        }}
        capabilities={PREVIEW_CAPABILITIES}
        onChange={change}
      />,
    );
    fireEvent.change(screen.getByLabelText(/width \(px\)/i), {
      target: { value: "1200" },
    });
    expect(change).toHaveBeenCalledWith(
      expect.objectContaining({
        resize: expect.objectContaining({ width: 1200 }),
      }),
    );
    expect(screen.getByRole("alert").textContent).toMatch(/Enter a width/);
  });
  it("has labeled controls and valid ARIA semantics", async () => {
    const { container } = render(
      <main>
        <SettingsForm
          id="test"
          value={{
            ...DEFAULT_SETTINGS,
            format: "image/jpeg",
            resize: { ...DEFAULT_SETTINGS.resize, mode: "custom", width: 800 },
          }}
          capabilities={PREVIEW_CAPABILITIES}
          onChange={() => {}}
        />
      </main>,
    );
    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(
      results.violations.map((item) => `${item.id}: ${item.description}`),
    ).toEqual([]);
  });
  it("prevents metadata retention when the capability is disabled", () => {
    render(
      <SettingsForm
        id="test"
        value={{ ...DEFAULT_SETTINGS, metadata: "preserve" }}
        capabilities={{
          ...PREVIEW_CAPABILITIES,
          supportsMetadataRetention: false,
        }}
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole("alert").textContent).toMatch(/unavailable/);
  });
});
