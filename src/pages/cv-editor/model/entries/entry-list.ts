import { z } from "zod";

import type { CvContent } from "@/entities/cv";

export function readString(value: unknown): string {
	return typeof value === "string" ? value : "";
}

/** The empty value of each field of an Entry schema, so a field is only described there. */
export function emptyEntryOf<
	S extends z.ZodObject<Record<string, z.ZodString | z.ZodBoolean>>,
>(schema: S): z.infer<S> {
	return Object.fromEntries(
		Object.entries(schema.shape).map(([key, field]) => [
			key,
			field instanceof z.ZodBoolean ? false : "",
		]),
	) as z.infer<S>;
}

/** Stored entries can lack fields: a missing or mistyped one takes its empty value. */
export function readEntry<T extends Record<string, string | boolean>>(
	raw: unknown,
	empty: T,
): T {
	const stored = Object(raw) as Record<string, unknown>;
	return Object.fromEntries(
		Object.entries(empty).map(([key, emptyValue]) => [
			key,
			typeof stored[key] === typeof emptyValue ? stored[key] : emptyValue,
		]),
	) as T;
}

/** Moves an entry to `toIndex` (0-based). No-op if the id or index is invalid. */
export function moveEntryTo<T extends { id: string }>(
	list: T[],
	id: string,
	toIndex: number,
): T[] {
	const fromIndex = list.findIndex((entry) => entry.id === id);
	if (
		fromIndex < 0 ||
		toIndex < 0 ||
		toIndex >= list.length ||
		fromIndex === toIndex
	) {
		return list;
	}
	const next = [...list];
	const [item] = next.splice(fromIndex, 1);
	next.splice(toIndex, 0, item);
	return next;
}

/** Reads a typed entry list from a CV content key. */
export function entriesOf<T>(
	content: CvContent,
	key: string,
	read: (raw: unknown) => T,
): T[] {
	const raw = content[key];
	if (!Array.isArray(raw)) {
		return [];
	}
	return raw.map(read);
}

/** Writes an entry list into a CV content key without dropping other sections. */
export function withContentEntries<T>(
	content: CvContent,
	key: string,
	entries: T[],
): CvContent {
	return {
		...content,
		[key]: entries.map((entry) => ({ ...entry })),
	};
}
