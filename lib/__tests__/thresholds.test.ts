import { describe, it, expect } from "vitest";
import { getTier, getReverseTier } from "../thresholds";

describe("thresholds", () => {
  describe("getTier", () => {
    it("should return low for values below or at low threshold", () => {
      const thresholds = { low: 5, high: 20 };
      expect(getTier(3, thresholds)).toBe("low");
      expect(getTier(5, thresholds)).toBe("low");
    });

    it("should return high for values at or above high threshold", () => {
      const thresholds = { low: 5, high: 20 };
      expect(getTier(20, thresholds)).toBe("high");
      expect(getTier(25, thresholds)).toBe("high");
    });

    it("should return medium for values between thresholds", () => {
      const thresholds = { low: 5, high: 20 };
      expect(getTier(10, thresholds)).toBe("medium");
      expect(getTier(15, thresholds)).toBe("medium");
    });
  });

  describe("getReverseTier", () => {
    it("should return low for values below low threshold", () => {
      const thresholds = { low: 3, high: 6 };
      expect(getReverseTier(2, thresholds)).toBe("low");
    });

    it("should return high for values at or above high threshold", () => {
      const thresholds = { low: 3, high: 6 };
      expect(getReverseTier(6, thresholds)).toBe("high");
      expect(getReverseTier(8, thresholds)).toBe("high");
    });

    it("should return medium for values between thresholds", () => {
      const thresholds = { low: 3, high: 6 };
      expect(getReverseTier(4, thresholds)).toBe("medium");
      expect(getReverseTier(5, thresholds)).toBe("medium");
    });
  });
});
