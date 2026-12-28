/** @vitest-environment jsdom */

import "fake-indexeddb/auto";

import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import { isValidElement, type ReactNode, useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { type Cv, createEmptyCvContent, getCv, putCv } from "@/entities/cv";
import {
	SidebarPortalProvider,
	useSidebarPortalHost,
} from "@/shared/lib/sidebar-portal";
import { CvEditorPage } from "../cv-editor-page";
import { ReactPdfCanadianDocument } from "../preview/react-pdf-canadian-document";

function textsOf(node: ReactNode): string[] {
	if (typeof node === "string") {
		return [node];
	}
	if (Array.isArray(node)) {
		return node.flatMap(textsOf);
	}
	if (!isValidElement<{ children?: ReactNode }>(node)) {
		return [];
	}
	return textsOf(node.props.children);
}

// PDFViewer cannot run in jsdom: list the texts of the document it would get.
vi.mock("../preview/react-pdf-preview", () => ({
	ReactPdfPreview: ({ cv }: { cv: Cv }) => (
		<output aria-label="preview">
			{textsOf(ReactPdfCanadianDocument({ cv })).join("\n")}
		</output>
	),
}));

afterEach(cleanup);

function HostBinder({ host }: { host: HTMLElement }) {
	const { setHost } = useSidebarPortalHost();

	useEffect(() => {
		setHost(host);
		return () => setHost(null);
	}, [host, setHost]);

	return null;
}

describe("CvEditorPage custom sections", () => {
	it("removes a deleted section from storage and preview without any other edit", async () => {
		const cv: Cv = {
			id: "cv-1",
			title: "Frontend CV",
			locale: "en",
			content: {
				...createEmptyCvContent(),
				customSections: [
					{ id: "c1", title: "Volunteering", description: "" },
					{ id: "c2", title: "Awards", description: "" },
				],
				sectionOrder: [
					"identity",
					"experiences",
					"education",
					"languages",
					"custom:c1",
					"custom:c2",
				],
			},
			createdAt: 1,
			updatedAt: 1,
		};
		await putCv(cv);
		const host = document.createElement("div");
		document.body.appendChild(host);
		render(
			<SidebarPortalProvider>
				<HostBinder host={host} />
				<CvEditorPage cv={cv} />
			</SidebarPortalProvider>,
		);
		const preview = screen.getByLabelText("preview");
		expect(preview.textContent).toContain("Volunteering");

		fireEvent.click(
			within(host).getAllByRole("button", {
				name: "cvEditor.customs.delete",
			})[0],
		);
		fireEvent.click(
			screen.getByRole("button", { name: "cvEditor.customs.deleteConfirm" }),
		);

		await waitFor(
			() => {
				expect(preview.textContent).not.toContain("Volunteering");
			},
			{ timeout: 3000 },
		);
		expect(preview.textContent).toContain("Awards");
		const saved = await getCv(cv.id);
		expect(saved?.content.customSections).toEqual([
			{ id: "c2", title: "Awards", description: "" },
		]);
		expect(saved?.content.sectionOrder).toEqual([
			"identity",
			"experiences",
			"education",
			"languages",
			"custom:c2",
		]);
	});
});
