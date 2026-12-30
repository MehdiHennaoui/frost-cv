import { isNotFound } from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { getCv } from "@/entities/cv";
import { Route } from "./cvs_.$cvId";

vi.mock("@/entities/cv", async (importOriginal) => ({
	...(await importOriginal<typeof import("@/entities/cv")>()),
	getCv: vi.fn(),
}));

afterEach(() => {
	vi.restoreAllMocks();
});

async function loadError(): Promise<unknown> {
	const loader = Route.options.loader as (context: {
		params: { cvId: string };
	}) => Promise<unknown>;

	try {
		return await loader({ params: { cvId: "some-cv" } });
	} catch (error) {
		return error;
	}
}

describe("CV route loader", () => {
	it("is not found, without logging, when the CV is missing", async () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		vi.mocked(getCv).mockResolvedValue(undefined);

		expect(isNotFound(await loadError())).toBe(true);
		expect(log).not.toHaveBeenCalled();
	});

	it("is not found and logs the cause when the CV cannot be read", async () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		const cause = new Error("read failed");
		vi.mocked(getCv).mockRejectedValue(cause);

		expect(isNotFound(await loadError())).toBe(true);
		expect(log).toHaveBeenCalledWith(cause);
	});
});
