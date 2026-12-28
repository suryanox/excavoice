import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ConfigPanel } from "./ConfigPanel";
import { DEFAULT_CONFIG, type ExcaVoiceConfig } from "../lib/storage";

const update = vi.fn();

function renderPanel(changes: Partial<ExcaVoiceConfig> = {}) {
  render(
    <ConfigPanel
      config={{ ...DEFAULT_CONFIG, ...changes }}
      update={update}
      status={null}
      onSave={vi.fn()}
    />,
  );
}

describe("ConfigPanel", () => {
  beforeEach(() => update.mockClear());

  it("asks for no credentials in local mode", () => {
    renderPanel();
    expect(screen.queryByLabelText("API key")).toBeNull();
    expect(screen.queryByLabelText("OpenRouter API key")).toBeNull();
  });

  it("asks only for a key in free mode", () => {
    renderPanel({ mode: "free" });
    expect(screen.getByLabelText("OpenRouter API key")).toBeTruthy();
    expect(screen.queryByLabelText("API base URL")).toBeNull();
  });

  it("shows all API fields in custom mode", () => {
    renderPanel({ mode: "custom" });
    expect(screen.getByLabelText("API base URL")).toBeTruthy();
    expect(screen.getByLabelText("API key")).toBeTruthy();
    expect(screen.getByLabelText("Model")).toBeTruthy();
  });

  it("switches mode", () => {
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Custom" }));
    expect(update).toHaveBeenCalledWith({ mode: "custom" });
  });
});
