import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useConfig } from "./useConfig";

const { getConfigMock, saveConfigMock } = vi.hoisted(() => ({
  getConfigMock: vi.fn(),
  saveConfigMock: vi.fn(),
}));
vi.mock("../lib/storage", () => ({
  DEFAULT_CONFIG: {
    mode: "local",
    baseUrl: "",
    apiKey: "",
    model: "",
    openRouterKey: "",
    language: "en",
    pauseSeconds: 5,
  },
  getConfig: (...args: unknown[]) => getConfigMock(...args),
  saveConfig: (...args: unknown[]) => saveConfigMock(...args),
}));

const logger = { info: vi.fn(), req: vi.fn(), success: vi.fn(), warn: vi.fn(), error: vi.fn() };

describe("useConfig", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    saveConfigMock.mockResolvedValue(undefined);
  });

  it("defaults to local and saves without credentials", async () => {
    const { result } = renderHook(() => useConfig(logger));
    await act(async () => {
      await result.current.save();
    });
    expect(saveConfigMock).toHaveBeenCalledWith(expect.objectContaining({ mode: "local" }));
  });

  it("does not switch the mode in use until a valid save", async () => {
    const { result } = renderHook(() => useConfig(logger));
    act(() => result.current.update({ mode: "free" }));
    await act(async () => {
      await result.current.save();
    });
    expect(result.current.status?.text).toMatch(/OpenRouter API key/);
    expect(result.current.saved.mode).toBe("local");

    act(() => result.current.update({ openRouterKey: " k " }));
    await act(async () => {
      await result.current.save();
    });
    expect(result.current.saved).toMatchObject({ mode: "free", openRouterKey: "k" });
  });

  it("loads persisted config", async () => {
    getConfigMock.mockResolvedValue({ mode: "custom", model: "m" });
    const { result } = renderHook(() => useConfig(logger));
    act(() => result.current.load());
    await waitFor(() => expect(result.current.saved.mode).toBe("custom"));
    expect(result.current.config.model).toBe("m");
  });
});
