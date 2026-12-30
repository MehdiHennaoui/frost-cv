import { describe, expect, it } from "vitest";

import {
	currentMonthValue,
	formatMonthYear,
	monthDateRangeLabel,
} from "./month-year";

describe("currentMonthValue", () => {
	it("formats the calendar month as YYYY-MM", () => {
		expect(currentMonthValue(new Date(2026, 9, 28))).toBe("2026-10");
	});
});

describe("formatMonthYear / monthDateRangeLabel", () => {
	it("formats month names from the CV locale", () => {
		expect(formatMonthYear("2020-01", "en")).toBe("Jan 2020");
		expect(formatMonthYear("2020-01", "fr")).toBe("janv. 2020");
		expect(
			monthDateRangeLabel(
				{ startMonth: "2020-01", endMonth: "2021-06" },
				{ locale: "en" },
			),
		).toBe("From Jan 2020 to Jun 2021");
		expect(
			monthDateRangeLabel(
				{ startMonth: "2020-01", endMonth: "", isCurrent: true },
				{ locale: "fr", presentLabel: "Présent" },
			),
		).toBe("De janv. 2020 à Présent");
		expect(
			monthDateRangeLabel(
				{ startMonth: "2016-09", endMonth: "" },
				{ locale: "en" },
			),
		).toBe("Sep 2016");
	});
});
