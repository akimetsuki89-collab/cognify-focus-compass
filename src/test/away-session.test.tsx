import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useFocusSession } from "@/hooks/useFocusSession";
import { DEFAULT_SETTINGS } from "@/lib/data";

afterEach(() => vi.restoreAllMocks());

it("queues every return and saves study and wasting-time labels exactly once", async () => {
  const save = vi.fn();
  const { result } = renderHook(() => useFocusSession(DEFAULT_SETTINGS, save));
  await act(async () => { await result.current.start({ useCamera: false, goal: "Revision", subject: "Physics" }); });
  let now = 1000;
  vi.spyOn(performance, "now").mockImplementation(() => now);
  const visibility = (hidden: boolean) => {
    Object.defineProperty(document, "hidden", { configurable: true, value: hidden });
    act(() => document.dispatchEvent(new Event("visibilitychange")));
  };
  visibility(true);
  now += 1000;
  visibility(false);
  await waitFor(() => expect(result.current.pendingAway?.ms).toBe(1000));
  visibility(true);
  now += 2000;
  visibility(false);
  act(() => result.current.logAway({ appId: null, name: "Wasting time", kind: "distraction" }));
  expect(result.current.pendingAway?.ms).toBe(2000);
  act(() => result.current.logAway({ appId: null, name: "Studying", kind: "study" }));
  expect(result.current.pendingAway).toBeNull();
  act(() => { result.current.end(); });
  expect(save).toHaveBeenCalledTimes(1);
  expect(save.mock.calls[0]?.[0].awayLog).toEqual([
    expect.objectContaining({ kind: "distraction", ms: 1000 }),
    expect.objectContaining({ kind: "study", ms: 2000 }),
  ]);
});