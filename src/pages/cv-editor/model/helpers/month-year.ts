import type { CvLocale } from "@/entities/cv";

type MonthRangeFields = {
	startMonth: string;
	endMonth: string;
	isCurrent?: boolean;
};

type MonthDateRangeLabelOptions = {
	locale: CvLocale;
	/** Present/Présent already resolved for the CV locale. */
	presentLabel?: string;
};

/** Current calendar month as `YYYY-MM` (for `<input type="month" max>`). */
export function currentMonthValue(now = new Date()): string {
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, "0");
	return `${year}-${month}`;
}

/** Preview date range; month names follow the CV locale. */
export function monthDateRangeLabel(
	entry: MonthRangeFields,
	{ locale, presentLabel }: MonthDateRangeLabelOptions,
): string {
	const start = entry.startMonth
		? formatMonthYear(entry.startMonth, locale)
		: "";
	const end =
		entry.isCurrent && presentLabel
			? presentLabel
			: entry.endMonth
				? formatMonthYear(entry.endMonth, locale)
				: "";
	if (start && end) {
		return locale === "fr" ? `De ${start} à ${end}` : `From ${start} to ${end}`;
	}
	return start || end;
}

/** Formats `YYYY-MM` for preview using the CV locale (`en` / `fr`). */
export function formatMonthYear(value: string, locale: CvLocale): string {
	const match = /^(\d{4})-(\d{2})$/.exec(value);
	if (!match) {
		return value;
	}
	const date = new Date(Number(match[1]), Number(match[2]) - 1, 1);
	return new Intl.DateTimeFormat(locale, {
		month: "short",
		year: "numeric",
	}).format(date);
}
