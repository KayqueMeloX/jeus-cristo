import { afterEach, describe, expect, it } from "vitest";
import {
  VSL_RESUME_MIN_SECONDS,
  clearVslProgress,
  readVslProgress,
  vturbFakeProgress,
  writeVslProgress,
} from "./vturb-vsl";

const KEY = "test_vsl_progress";

afterEach(() => {
  localStorage.clear();
});

describe("VTurb fake progress curve", () => {
  it("starts at 0, finishes at 100, and races ahead of linear time", () => {
    expect(vturbFakeProgress(0, 100)).toBe(0);
    expect(vturbFakeProgress(100, 100)).toBe(100);
    expect(vturbFakeProgress(30, 100)).toBeGreaterThan(50);
    expect(vturbFakeProgress(40, 100)).toBeGreaterThan(58);
    expect(vturbFakeProgress(40, 100)).toBeLessThan(65);
    expect(vturbFakeProgress(80, 100)).toBeLessThan(95);
    expect(vturbFakeProgress(80, 100)).toBeGreaterThan(vturbFakeProgress(40, 100));
  });

  it("stays at 0 when duration is missing", () => {
    expect(vturbFakeProgress(12, 0)).toBe(0);
    expect(vturbFakeProgress(12, Number.NaN)).toBe(0);
  });
});

describe("VSL resume storage", () => {
  it("ignores progress under the resume threshold and restores later timestamps", () => {
    writeVslProgress(KEY, VSL_RESUME_MIN_SECONDS - 1);
    expect(readVslProgress(KEY)).toBeNull();
    writeVslProgress(KEY, 24.5);
    expect(readVslProgress(KEY)).toBe(24.5);
    clearVslProgress(KEY);
    expect(readVslProgress(KEY)).toBeNull();
  });
});
