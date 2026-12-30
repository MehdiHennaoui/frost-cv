/** @vitest-environment jsdom */

import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { type Cv, createEmptyCvContent } from "@/entities/cv";
import {
	EditorForm,
	EditorFormProvider,
} from "../../model/form/editor-form-context";
import { EntryDeleteConfirmProvider } from "../entries/entry-delete-confirm-context";
import { ExperiencesSectionForm } from "./experiences-section-form";

function renderExperiences(cv: Cv, onPersisted = vi.fn()) {
	return render(
		<EditorFormProvider cv={cv} onPersisted={onPersisted}>
			<EntryDeleteConfirmProvider>
				<EditorForm>
					<ExperiencesSectionForm />
				</EditorForm>
			</EntryDeleteConfirmProvider>
		</EditorFormProvider>,
	);
}

const saveCvMock = vi.fn();

vi.mock("@/entities/cv", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@/entities/cv")>();
	return {
		...actual,
		saveCv: (...args: unknown[]) => saveCvMock(...args),
	};
});

vi.mock("../editors/rich-text-editor", () => ({
	RichTextEditor: ({
		id,
		value,
		onChange,
		onBlur,
	}: {
		id?: string;
		value: string;
		onChange: (html: string) => void;
		onBlur?: () => void;
	}) => (
		<textarea
			id={id}
			aria-label="cvEditor.experiences.field.description"
			value={value}
			onBlur={onBlur}
			onChange={(event) => onChange(event.target.value)}
		/>
	),
}));

afterEach(() => {
	cleanup();
	window.location.hash = "";
	vi.useRealTimers();
	saveCvMock.mockReset();
});

function sampleCv(): Cv {
	return {
		id: "cv-1",
		title: "Frontend CV",
		locale: "en",
		content: {
			...createEmptyCvContent(),
			experiences: [
				{
					id: "exp-1",
					jobTitle: "Engineer",
					company: "Acme",
					location: "Montreal",
					startMonth: "2020-01",
					endMonth: "2021-06",
					isCurrent: false,
					description: "",
				},
			],
		},
		createdAt: 1,
		updatedAt: 1,
	};
}

function expandFirstEntry() {
	fireEvent.click(
		screen.getByRole("button", { name: /^cvEditor\.entry\.expand$/ }),
	);
}

function twoExperiencesCv(): Cv {
	return {
		id: "cv-1",
		title: "Frontend CV",
		locale: "en",
		content: {
			...createEmptyCvContent(),
			experiences: [
				{
					id: "exp-1",
					jobTitle: "Engineer",
					company: "Acme",
					location: "Montreal",
					startMonth: "2020-01",
					endMonth: "2021-06",
					isCurrent: false,
					description: "",
				},
				{
					id: "exp-2",
					jobTitle: "Designer",
					company: "Beta",
					location: "Toronto",
					startMonth: "2018-01",
					endMonth: "2019-06",
					isCurrent: false,
					description: "",
				},
			],
		},
		createdAt: 1,
		updatedAt: 1,
	};
}

describe("ExperiencesSectionForm", () => {
	it("starts collapsed with a live scan label and expands the form body", () => {
		renderExperiences(sampleCv());

		expect(screen.getByText("1 · Engineer · Acme")).toBeTruthy();
		expect(
			screen.queryByLabelText("cvEditor.experiences.field.jobTitle"),
		).toBeNull();

		expandFirstEntry();

		expect(
			screen.getByLabelText("cvEditor.experiences.field.jobTitle"),
		).toBeTruthy();
		expect(screen.getByText("1 · Engineer · Acme")).toBeTruthy();

		fireEvent.change(
			screen.getByLabelText("cvEditor.experiences.field.jobTitle"),
			{ target: { value: "Senior Engineer" } },
		);

		expect(screen.getByText("1 · Senior Engineer · Acme")).toBeTruthy();

		fireEvent.click(screen.getByText("1 · Senior Engineer · Acme"));
		expect(
			screen.queryByLabelText("cvEditor.experiences.field.jobTitle"),
		).toBeNull();
	});

	it("header control expands all entries, then collapses all when any is open", () => {
		renderExperiences(twoExperiencesCv());

		expect(
			screen.queryByLabelText("cvEditor.experiences.field.jobTitle"),
		).toBeNull();

		fireEvent.click(
			screen.getByRole("button", { name: "cvEditor.entry.expandAll" }),
		);

		expect(
			screen.getAllByLabelText("cvEditor.experiences.field.jobTitle"),
		).toHaveLength(2);

		fireEvent.click(
			screen.getByRole("button", { name: "cvEditor.entry.collapseAll" }),
		);

		expect(
			screen.queryByLabelText("cvEditor.experiences.field.jobTitle"),
		).toBeNull();
	});

	it("expands only the entry matching the location hash", () => {
		window.location.hash = "exp-2";
		renderExperiences(twoExperiencesCv());

		expect(
			screen.getAllByLabelText("cvEditor.experiences.field.jobTitle"),
		).toHaveLength(1);
		expect(screen.getByDisplayValue("Designer")).toBeTruthy();
		expect(screen.queryByDisplayValue("Engineer")).toBeNull();
	});

	it("debounces experience persistence by 1s", async () => {
		const cv = sampleCv();
		const onPersisted = vi.fn();
		saveCvMock.mockImplementation(async (next: Cv) => ({
			...next,
			updatedAt: 2,
		}));
		vi.useFakeTimers({
			toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"],
		});

		renderExperiences(cv, onPersisted);
		expandFirstEntry();

		fireEvent.change(
			screen.getByLabelText("cvEditor.experiences.field.jobTitle"),
			{
				target: { value: "Senior Engineer" },
			},
		);

		await vi.advanceTimersByTimeAsync(999);
		expect(saveCvMock).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(1);
		expect(saveCvMock).toHaveBeenCalledTimes(1);
		expect(saveCvMock.mock.calls[0]?.[0].content.experiences[0].jobTitle).toBe(
			"Senior Engineer",
		);
		await Promise.resolve();
		expect(onPersisted).toHaveBeenCalled();
	});

	it("flushes pending experience on field blur", async () => {
		const cv = sampleCv();
		const onPersisted = vi.fn();
		saveCvMock.mockImplementation(async (next: Cv) => ({
			...next,
			updatedAt: 2,
		}));
		vi.useFakeTimers({
			toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"],
		});

		renderExperiences(cv, onPersisted);
		expandFirstEntry();

		const jobTitle = screen.getByLabelText(
			"cvEditor.experiences.field.jobTitle",
		);
		fireEvent.change(jobTitle, { target: { value: "Lead" } });
		await act(async () => {
			fireEvent.blur(jobTitle);
		});

		expect(saveCvMock).toHaveBeenCalledTimes(1);
		expect(onPersisted).toHaveBeenCalled();
	});

	it("hides end month when current position is checked", async () => {
		saveCvMock.mockImplementation(async (next: Cv) => ({
			...next,
			updatedAt: 2,
		}));
		vi.useFakeTimers({
			toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"],
		});
		renderExperiences(sampleCv());
		expandFirstEntry();

		expect(
			screen.getByLabelText("cvEditor.experiences.field.endMonth"),
		).toBeTruthy();

		fireEvent.click(
			screen.getByRole("checkbox", {
				name: "cvEditor.experiences.field.isCurrent",
			}),
		);

		expect(
			screen.queryByLabelText("cvEditor.experiences.field.endMonth"),
		).toBeNull();
		await act(async () => {
			await vi.advanceTimersByTimeAsync(1000);
		});
		expect(saveCvMock.mock.calls[0]?.[0].content.experiences[0]).toMatchObject({
			isCurrent: true,
			endMonth: "",
		});
	});

	it("adds an experience, persists after the debounce, and focuses its first field", async () => {
		const cv = sampleCv();
		saveCvMock.mockImplementation(async (next: Cv) => ({
			...next,
			updatedAt: 2,
		}));
		vi.useFakeTimers({
			toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"],
		});
		vi.mocked(Element.prototype.scrollIntoView).mockClear();

		renderExperiences(cv);

		await act(async () => {
			fireEvent.click(
				screen.getByRole("button", { name: "cvEditor.experiences.add" }),
			);
		});
		const jobTitle = screen.getByLabelText(
			"cvEditor.experiences.field.jobTitle",
		);
		expect(document.activeElement).toBe(jobTitle);
		const entry = jobTitle.closest('[data-slot="collapsible"]');
		expect(entry).not.toBeNull();
		expect(entry?.scrollIntoView).toHaveBeenCalledWith({
			block: "center",
			behavior: "smooth",
		});
		expect(saveCvMock).not.toHaveBeenCalled();
		await act(async () => {
			await vi.advanceTimersByTimeAsync(1000);
		});

		expect(saveCvMock).toHaveBeenCalledTimes(1);
		expect(saveCvMock.mock.calls[0]?.[0].content.experiences).toHaveLength(2);
	});

	it("deletes an experience after confirmation", async () => {
		const cv = sampleCv();
		saveCvMock.mockImplementation(async (next: Cv) => ({
			...next,
			updatedAt: 2,
		}));
		vi.useFakeTimers({
			toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"],
		});

		renderExperiences(cv);

		fireEvent.click(
			screen.getByRole("button", { name: "cvEditor.experiences.delete" }),
		);
		const dialog = screen.getByRole("dialog");
		await act(async () => {
			fireEvent.click(
				within(dialog).getByRole("button", {
					name: "cvEditor.experiences.deleteConfirm",
				}),
			);
		});
		expect(saveCvMock).not.toHaveBeenCalled();
		await act(async () => {
			await vi.advanceTimersByTimeAsync(1000);
		});

		expect(saveCvMock).toHaveBeenCalledTimes(1);
		expect(saveCvMock.mock.calls[0]?.[0].content.experiences).toEqual([]);
	});

	it("blocks autosave and shows an error when end is before start", async () => {
		const cv = sampleCv();
		saveCvMock.mockImplementation(async (next: Cv) => ({
			...next,
			updatedAt: 2,
		}));
		vi.useFakeTimers({
			toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"],
		});

		renderExperiences(cv);
		expandFirstEntry();

		fireEvent.change(
			screen.getByLabelText("cvEditor.experiences.field.endMonth"),
			{
				target: { value: "2019-01" },
			},
		);

		expect(
			screen.getAllByText("cvEditor.experiences.errors.endBeforeStart"),
		).toHaveLength(2);

		await vi.advanceTimersByTimeAsync(1000);
		await act(async () => {
			fireEvent.blur(
				screen.getByLabelText("cvEditor.experiences.field.endMonth"),
			);
		});
		expect(saveCvMock).not.toHaveBeenCalled();
	});

	it("moves an experience via the position select", async () => {
		const cv = sampleCv();
		cv.content.experiences = [
			...(cv.content.experiences as object[]),
			{
				id: "exp-2",
				jobTitle: "Intern",
				company: "Beta",
				location: "",
				startMonth: "2019-01",
				endMonth: "2019-12",
				isCurrent: false,
				description: "",
			},
		];
		saveCvMock.mockImplementation(async (next: Cv) => ({
			...next,
			updatedAt: 2,
		}));

		vi.useFakeTimers({
			toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"],
		});
		renderExperiences(cv);

		fireEvent.click(
			screen.getAllByRole("button", {
				name: "cvEditor.experiences.position",
			})[0],
		);
		await act(async () => {
			fireEvent.click(screen.getAllByRole("menuitem")[1]);
		});
		expect(saveCvMock).not.toHaveBeenCalled();
		await act(async () => {
			await vi.advanceTimersByTimeAsync(1000);
		});

		expect(saveCvMock).toHaveBeenCalledTimes(1);
		expect(
			saveCvMock.mock.calls[0]?.[0].content.experiences.map(
				(e: { id: string }) => e.id,
			),
		).toEqual(["exp-2", "exp-1"]);
	});

	it("keeps a description on its experience when that entry is reordered", async () => {
		saveCvMock.mockImplementation(async (next: Cv) => next);
		vi.useFakeTimers({
			toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"],
		});
		renderExperiences(twoExperiencesCv());
		fireEvent.click(
			screen.getByRole("button", { name: "cvEditor.entry.expandAll" }),
		);
		const descriptions = () =>
			screen
				.getAllByLabelText<HTMLTextAreaElement>(
					"cvEditor.experiences.field.description",
				)
				.map((field) => field.value);

		fireEvent.change(
			screen.getAllByLabelText("cvEditor.experiences.field.description")[0],
			{ target: { value: "<p>Still first</p>" } },
		);
		fireEvent.click(
			screen.getAllByRole("button", {
				name: "cvEditor.experiences.position",
			})[0],
		);
		await act(async () => {
			fireEvent.click(screen.getAllByRole("menuitem")[1]);
		});

		expect(descriptions()).toEqual(["", "<p>Still first</p>"]);
		await act(async () => {
			await vi.advanceTimersByTimeAsync(1000);
		});
		expect(saveCvMock).toHaveBeenCalledTimes(1);
		expect(saveCvMock.mock.calls[0]?.[0].content.experiences).toMatchObject([
			{ id: "exp-2", description: "" },
			{ id: "exp-1", description: "<p>Still first</p>" },
		]);
	});

	it("shows an explicit delete label on the delete control", () => {
		renderExperiences(sampleCv());

		expect(
			screen.getByRole("button", { name: "cvEditor.experiences.delete" }),
		).toBeTruthy();
	});
});
