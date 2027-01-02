/** @vitest-environment jsdom */

import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
	type Cv,
	createEmptyCvContent,
	libraryExportFile,
} from "@/entities/cv";
import { CvListPage } from "./cv-list-page";

vi.mock("../model/use-cv-list-navigation", () => ({
	useCvListNavigation: () => ({
		onCreated: vi.fn(),
		onDeleted: vi.fn(),
		onLibraryImported: vi.fn(),
	}),
}));

afterEach(() => {
	cleanup();
});

const sampleCvs: Cv[] = [
	{
		id: "1",
		title: "Frontend CV",
		locale: "en",
		content: {},
		createdAt: 1_000,
		updatedAt: 1_700_000_000_000,
	},
	{
		id: "2",
		title: "CV Québec",
		locale: "fr",
		content: {},
		createdAt: 2_000,
		updatedAt: 1_600_000_000_000,
	},
];

describe("CvListPage", () => {
	it("shows an empty state when there are no CVs", () => {
		render(<CvListPage cvs={[]} />);

		expect(screen.getByText("cvList.empty")).toBeTruthy();
	});

	it("lists each CV title, locale, and updated time", () => {
		render(<CvListPage cvs={sampleCvs} />);

		expect(screen.getByText("Frontend CV")).toBeTruthy();
		expect(screen.getByText("CV Québec")).toBeTruthy();
		expect(screen.getAllByText(/^cvList\.meta$/).length).toBe(2);
	});

	it("opens the create modal from the Create new CV button", () => {
		render(<CvListPage cvs={[]} />);

		fireEvent.click(screen.getByRole("button", { name: "cvList.create" }));

		expect(
			screen.getByRole("heading", { name: "createCv.title" }),
		).toBeTruthy();
		expect(screen.getByLabelText("createCv.fieldTitle")).toBeTruthy();
		expect(screen.getByLabelText("createCv.fieldLocale")).toBeTruthy();
	});

	it("opens the import modal from the Import CV button", () => {
		render(<CvListPage cvs={[]} />);

		fireEvent.click(screen.getByRole("button", { name: "cvList.import" }));

		expect(
			screen.getByRole("heading", { name: "cvExport.importTitle" }),
		).toBeTruthy();
		expect(screen.getByText("cvExport.importDescription")).toBeTruthy();
	});

	it("opens the library import modal from Import library", () => {
		render(<CvListPage cvs={[]} />);

		fireEvent.click(
			screen.getByRole("button", { name: "cvList.importLibrary" }),
		);

		expect(
			screen.getByRole("heading", { name: "libraryImport.title" }),
		).toBeTruthy();
		expect(screen.getByText("libraryImport.description")).toBeTruthy();
		expect(
			screen.getByRole("button", { name: "libraryImport.add" }),
		).toBeTruthy();
		expect(
			screen.getByRole("button", { name: "libraryImport.replace" }),
		).toBeTruthy();
	});

	it("opens a delete confirmation naming the CV", () => {
		render(<CvListPage cvs={sampleCvs} />);

		const [deleteButton] = screen.getAllByRole("button", {
			name: "cvList.deleteNamed",
		});
		expect(deleteButton).toBeTruthy();
		fireEvent.click(deleteButton);

		expect(
			screen.getByRole("heading", { name: "deleteCv.title" }),
		).toBeTruthy();
		expect(screen.getByText("deleteCv.description")).toBeTruthy();
	});

	it("exports a CV from its card via the download helper", () => {
		const downloadFile = vi.fn();
		render(<CvListPage cvs={sampleCvs} downloadFile={downloadFile} />);

		const [exportButton] = screen.getAllByRole("button", {
			name: "cvList.exportNamed",
		});
		fireEvent.click(exportButton);

		expect(downloadFile).toHaveBeenCalledTimes(1);
		expect(downloadFile.mock.calls[0]?.[0]).toBe("frontend-cv.json");
		expect(JSON.parse(downloadFile.mock.calls[0]?.[1] as string)).toEqual(
			expect.objectContaining({
				schemaVersion: 1,
				title: "Frontend CV",
				locale: "en",
			}),
		);
	});

	it("disables library export controls when empty or nothing is selected", () => {
		const { rerender } = render(<CvListPage cvs={[]} />);

		expect(
			(
				screen.getByRole("button", {
					name: "cvList.exportAll",
				}) as HTMLButtonElement
			).disabled,
		).toBe(true);
		expect(
			(
				screen.getByRole("button", {
					name: "cvList.exportSelected",
				}) as HTMLButtonElement
			).disabled,
		).toBe(true);
		expect(
			screen.queryByRole("button", { name: "cvList.selectAll" }),
		).toBeNull();

		rerender(<CvListPage cvs={sampleCvs} />);

		expect(
			(
				screen.getByRole("button", {
					name: "cvList.exportAll",
				}) as HTMLButtonElement
			).disabled,
		).toBe(false);
		expect(
			(
				screen.getByRole("button", {
					name: "cvList.exportSelected",
				}) as HTMLButtonElement
			).disabled,
		).toBe(true);
		expect(
			screen.getByRole("button", { name: "cvList.selectAll" }),
		).toBeTruthy();
	});

	it("exports all CVs in list order and clears selection", () => {
		const downloadFile = vi.fn();
		render(<CvListPage cvs={sampleCvs} downloadFile={downloadFile} />);

		fireEvent.click(screen.getByRole("button", { name: "cvList.selectAll" }));
		expect(
			(
				screen.getByRole("button", {
					name: "cvList.exportSelected",
				}) as HTMLButtonElement
			).disabled,
		).toBe(false);

		fireEvent.click(screen.getByRole("button", { name: "cvList.exportAll" }));

		expect(downloadFile).toHaveBeenCalledTimes(1);
		expect(downloadFile.mock.calls[0]?.[0]).toBe("frost-cv-library.json");
		expect(JSON.parse(downloadFile.mock.calls[0]?.[1] as string)).toEqual({
			schemaVersion: 1,
			cvs: [
				expect.objectContaining({ title: "Frontend CV", locale: "en" }),
				expect.objectContaining({ title: "CV Québec", locale: "fr" }),
			],
		});
		expect(
			(
				screen.getByRole("button", {
					name: "cvList.exportSelected",
				}) as HTMLButtonElement
			).disabled,
		).toBe(true);
	});

	it("exports selected CVs in list order, not click order", () => {
		const downloadFile = vi.fn();
		render(<CvListPage cvs={sampleCvs} downloadFile={downloadFile} />);

		const checkboxes = screen.getAllByRole("checkbox");
		fireEvent.click(checkboxes[1] as HTMLElement);
		fireEvent.click(checkboxes[0] as HTMLElement);
		fireEvent.click(
			screen.getByRole("button", { name: "cvList.exportSelected" }),
		);

		expect(downloadFile).toHaveBeenCalledTimes(1);
		expect(JSON.parse(downloadFile.mock.calls[0]?.[1] as string)).toEqual({
			schemaVersion: 1,
			cvs: [
				expect.objectContaining({ title: "Frontend CV" }),
				expect.objectContaining({ title: "CV Québec" }),
			],
		});
		expect(
			(
				screen.getByRole("button", {
					name: "cvList.exportSelected",
				}) as HTMLButtonElement
			).disabled,
		).toBe(true);
	});

	it("drops the selection of a deleted CV", async () => {
		const { rerender } = render(
			<CvListPage cvs={sampleCvs} deleteCv={vi.fn(async () => {})} />,
		);

		fireEvent.click(screen.getAllByRole("checkbox")[0] as HTMLElement);
		await deleteFirstCv();
		rerender(<CvListPage cvs={[sampleCvs[1] as Cv]} />);

		expect(exportSelectedButton().disabled).toBe(true);
		expect(
			screen.getByRole("button", { name: "cvList.selectAll" }),
		).toBeTruthy();
	});

	it("keeps the other selected CVs selected when one is deleted", async () => {
		const downloadFile = vi.fn();
		const deleteCv = vi.fn(async () => {});
		const { rerender } = render(
			<CvListPage
				cvs={sampleCvs}
				deleteCv={deleteCv}
				downloadFile={downloadFile}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "cvList.selectAll" }));
		await deleteFirstCv();
		rerender(
			<CvListPage cvs={[sampleCvs[1] as Cv]} downloadFile={downloadFile} />,
		);
		fireEvent.click(exportSelectedButton());

		expect(JSON.parse(downloadFile.mock.calls[0]?.[1] as string)).toEqual({
			schemaVersion: 1,
			cvs: [expect.objectContaining({ title: "CV Québec" })],
		});
	});

	it("clears the selection after a library import in replace mode", async () => {
		const importLibraryCvs = vi.fn(async () => []);
		render(<CvListPage cvs={sampleCvs} importLibraryCvs={importLibraryCvs} />);

		fireEvent.click(screen.getByRole("button", { name: "cvList.selectAll" }));
		fireEvent.click(
			screen.getByRole("button", { name: "cvList.importLibrary" }),
		);
		fireEvent.click(
			screen.getByRole("button", { name: "libraryImport.replace" }),
		);
		fireEvent.click(
			screen.getByRole("button", { name: "libraryImport.confirmReplace" }),
		);
		const { text } = libraryExportFile(
			sampleCvs.map((cv) => ({ ...cv, content: createEmptyCvContent() })),
		);
		fireEvent.change(
			document.querySelector('input[type="file"]') as HTMLInputElement,
			{ target: { files: [new File([text], "library.json")] } },
		);

		await waitFor(() => {
			expect(exportSelectedButton().disabled).toBe(true);
		});
		expect(importLibraryCvs).toHaveBeenCalledWith(expect.anything(), "replace");
	});
});

async function deleteFirstCv() {
	fireEvent.click(
		screen.getAllByRole("button", {
			name: "cvList.deleteNamed",
		})[0] as HTMLElement,
	);
	fireEvent.click(screen.getByRole("button", { name: "deleteCv.confirm" }));
	await waitFor(() => {
		expect(screen.queryByRole("dialog")).toBeNull();
	});
}

function exportSelectedButton() {
	return screen.getByRole("button", {
		name: "cvList.exportSelected",
	}) as HTMLButtonElement;
}
