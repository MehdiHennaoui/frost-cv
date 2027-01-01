/** @vitest-environment jsdom */

import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { type Cv, type CvContent, createEmptyCvContent } from "@/entities/cv";
import { toast } from "@/shared/ui/toast";
import { EditorBoundField } from "../../ui/editors/editor-bound-field";
import { CvSettingsForm } from "../../ui/settings/cv-settings-form";
import { createEmptyExperience } from "../experiences/experience-fields";
import {
	EditorForm,
	EditorFormProvider,
	useEditorForm,
} from "./editor-form-context";

const saveCvMock = vi.fn();

vi.mock("@/entities/cv", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@/entities/cv")>();
	return {
		...actual,
		saveCv: (...args: unknown[]) => saveCvMock(...args),
	};
});

vi.mock("@/shared/ui/toast", () => ({ toast: { add: vi.fn() } }));

/** Real bound fields, labelled by their form path. */
function Fields() {
	const form = useEditorForm();
	const bound = (name: string, control?: "month") => (
		<EditorBoundField name={name} id={name} label={name} control={control} />
	);

	return (
		<>
			<CvSettingsForm />
			{bound("identity.firstName")}
			{bound("identity.lastName")}
			<form.Field name="experiences" mode="array">
				{(experiences) => (
					<>
						{experiences.state.value.map((entry, index) => (
							<div key={entry.id}>
								{bound(`experiences[${index}].jobTitle`)}
								{bound(`experiences[${index}].startMonth`, "month")}
								{bound(`experiences[${index}].endMonth`, "month")}
							</div>
						))}
						<button
							type="button"
							onClick={() => experiences.pushValue(createEmptyExperience())}
						>
							add experience
						</button>
					</>
				)}
			</form.Field>
		</>
	);
}

/** Feeds each saved CV back into the provider, as the editor page does. */
function Editor({ initialCv }: { initialCv: Cv }) {
	const [cv, setCv] = useState(initialCv);

	return (
		<EditorFormProvider cv={cv} onPersisted={setCv}>
			<EditorForm>
				<Fields />
			</EditorForm>
			<button type="button">outside the form</button>
			<output data-testid="shown-cv">{JSON.stringify(cv)}</output>
		</EditorFormProvider>
	);
}

function experienceWith(startMonth: string, endMonth: string) {
	return {
		...createEmptyExperience(),
		id: "exp-1",
		jobTitle: "Engineer",
		startMonth,
		endMonth,
	};
}

function renderEditor(content: Partial<CvContent> = {}) {
	const initialCv: Cv = {
		id: "cv-1",
		title: "Frontend CV",
		locale: "en",
		content: {
			...createEmptyCvContent(),
			identity: { firstName: "Ada" },
			...content,
		},
		createdAt: 1,
		updatedAt: 1,
	};
	let stored = initialCv;
	let holdNext = false;
	let commitHeld: (() => void) | undefined;
	saveCvMock.mockImplementation(
		(next: Cv) =>
			new Promise<Cv>((resolve) => {
				const commit = () => {
					stored = { ...next, updatedAt: next.updatedAt + 1 };
					resolve(stored);
				};
				if (holdNext) {
					holdNext = false;
					commitHeld = commit;
				} else {
					commit();
				}
			}),
	);

	const view = render(<Editor initialCv={initialCv} />);

	return {
		...view,
		initialCv,
		stored: () => stored,
		/** The CV the page shows: what it last received through onPersisted. */
		shownCv: (): Cv =>
			JSON.parse(screen.getByTestId("shown-cv").textContent ?? ""),
		/** Later saves still complete at once, so an unchained one would overtake. */
		holdNextSave() {
			holdNext = true;
		},
		async releaseSave() {
			await act(async () => {
				commitHeld?.();
			});
		},
		failNextSave() {
			// The hook logs the error; keep the test output clean.
			vi.spyOn(console, "error").mockImplementation(() => {});
			saveCvMock.mockImplementationOnce(() =>
				Promise.reject(new Error("disk full")),
			);
		},
	};
}

function input(label: string) {
	return screen.getByLabelText<HTMLInputElement>(label);
}

function type(label: string, value: string) {
	fireEvent.change(input(label), { target: { value } });
}

async function blur(label: string, relatedTarget: Element | null = null) {
	await act(async () => {
		fireEvent.blur(input(label), { relatedTarget });
	});
}

async function waitForDebounce(ms = 1000) {
	await act(() => vi.advanceTimersByTimeAsync(ms));
}

const TITLE = "cvEditor.settings.titleLabel";
const LOCALE = "cvEditor.settings.localeLabel";

beforeEach(() => {
	vi.useFakeTimers({
		toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"],
	});
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.restoreAllMocks();
	saveCvMock.mockReset();
	vi.mocked(toast.add).mockClear();
});

describe("editor form autosave", () => {
	it("saves the latest value once, 1s after the last edit", async () => {
		const editor = renderEditor();

		type("identity.firstName", "Augusta");
		type("identity.firstName", "Grace");
		await waitForDebounce(999);
		expect(editor.stored()).toBe(editor.initialCv);

		await waitForDebounce(1);
		expect(saveCvMock).toHaveBeenCalledTimes(1);
		expect(editor.stored().content.identity).toMatchObject({
			firstName: "Grace",
		});
	});

	it("keeps the debounce while focus moves between fields", async () => {
		const editor = renderEditor();

		type("identity.firstName", "Grace");
		await blur("identity.firstName", input("identity.lastName"));
		expect(editor.stored()).toBe(editor.initialCv);

		await waitForDebounce();
		expect(editor.stored().content.identity).toMatchObject({
			firstName: "Grace",
		});
	});

	it("saves at once when focus moves to a control outside the form", async () => {
		const editor = renderEditor();

		type("identity.firstName", "Grace");
		await blur(
			"identity.firstName",
			screen.getByRole("button", { name: "outside the form" }),
		);

		expect(editor.stored().content.identity).toMatchObject({
			firstName: "Grace",
		});
	});

	it("saves a pending edit when the editor unmounts", async () => {
		const editor = renderEditor();

		type("identity.firstName", "Grace");
		await act(async () => {
			editor.unmount();
		});

		expect(editor.stored().content.identity).toMatchObject({
			firstName: "Grace",
		});
	});

	it("does not save when flushing with no change", async () => {
		const editor = renderEditor();

		await blur("identity.firstName");
		await act(async () => {
			editor.unmount();
		});

		expect(saveCvMock).not.toHaveBeenCalled();
	});

	it("stores the reverted value when the user reverts during a save", async () => {
		const editor = renderEditor();
		editor.holdNextSave();

		type("identity.firstName", "X");
		await waitForDebounce();
		type("identity.firstName", "Ada");
		await waitForDebounce();
		await editor.releaseSave();

		expect(editor.stored().content.identity).toMatchObject({
			firstName: "Ada",
		});
	});

	it("stores the latest value when an earlier save finishes late", async () => {
		const editor = renderEditor();
		editor.holdNextSave();

		type("identity.firstName", "Augusta");
		await waitForDebounce();
		type("identity.firstName", "Grace");
		await waitForDebounce();
		await editor.releaseSave();

		expect(editor.stored().content.identity).toMatchObject({
			firstName: "Grace",
		});
	});

	it("stores a queued valid edit when an invalid month is typed before it runs", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		const editor = renderEditor({
			experiences: [experienceWith("2020-01", "2021-06")],
		});
		editor.holdNextSave();

		type("identity.firstName", "X");
		await waitForDebounce();
		type("identity.firstName", "Grace");
		await waitForDebounce();
		type("experiences[0].endMonth", "2019-01");
		await editor.releaseSave();
		type("experiences[0].endMonth", "2021-06");
		await waitForDebounce();
		await act(async () => {
			editor.unmount();
		});

		expect(editor.stored().content.identity).toMatchObject({
			firstName: "Grace",
		});
	});

	it("never sends a queued invalid value that is corrected before it runs", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		const editor = renderEditor({
			experiences: [experienceWith("2020-01", "2021-06")],
		});
		editor.holdNextSave();

		type("identity.firstName", "X");
		await waitForDebounce();
		type("experiences[0].endMonth", "2019-01");
		await waitForDebounce();
		type("experiences[0].endMonth", "2021-07");
		await editor.releaseSave();

		expect(saveCvMock).not.toHaveBeenCalledWith(
			expect.objectContaining({
				content: expect.objectContaining({
					experiences: [expect.objectContaining({ endMonth: "2019-01" })],
				}),
			}),
		);
	});

	it("keeps and stores text typed during a save", async () => {
		const editor = renderEditor();
		editor.holdNextSave();

		type("identity.firstName", "Augusta");
		await waitForDebounce();
		type("identity.firstName", "Augusta Ada");
		await editor.releaseSave();
		expect(input("identity.firstName").value).toBe("Augusta Ada");

		await waitForDebounce();
		expect(editor.stored().content.identity).toMatchObject({
			firstName: "Augusta Ada",
		});
	});

	it("toasts, keeps the typed value and stores nothing when a save fails", async () => {
		const editor = renderEditor();
		editor.failNextSave();

		type("identity.firstName", "Grace");
		await waitForDebounce();

		expect(toast.add).toHaveBeenCalledWith({
			type: "error",
			title: "cvEditor.save.failed",
		});
		expect(input("identity.firstName").value).toBe("Grace");
		expect(editor.stored()).toBe(editor.initialCv);
		expect(editor.shownCv()).toEqual(editor.initialCv);
	});

	it("retries a failed save when focus leaves the editor", async () => {
		const editor = renderEditor();
		editor.failNextSave();

		type("identity.firstName", "Grace");
		await waitForDebounce();
		await blur("identity.firstName");

		expect(editor.stored().content.identity).toMatchObject({
			firstName: "Grace",
		});
	});

	it("saves the next edit after a failed save", async () => {
		const editor = renderEditor();
		editor.failNextSave();

		type("identity.firstName", "Grace");
		await waitForDebounce();
		type("identity.lastName", "Hopper");
		await waitForDebounce();

		expect(editor.stored().content.identity).toMatchObject({
			firstName: "Grace",
			lastName: "Hopper",
		});
	});

	it("saves nothing while a month is invalid, toasts once per episode, then saves once valid", async () => {
		const editor = renderEditor({
			experiences: [experienceWith("March 2020", "2021-01")],
		});

		type("experiences[0].jobTitle", "Lead");
		expect(screen.getByText("cvEditor.month.invalid")).toBeTruthy();
		await waitForDebounce();
		type("experiences[0].jobTitle", "Staff");
		await waitForDebounce();

		expect(editor.stored()).toBe(editor.initialCv);
		expect(editor.shownCv()).toEqual(editor.initialCv);
		expect(toast.add).toHaveBeenCalledTimes(1);
		expect(toast.add).toHaveBeenCalledWith({
			type: "error",
			title: "cvEditor.save.invalid",
		});

		type("experiences[0].startMonth", "2020-01");
		await waitForDebounce();
		expect(editor.stored().content.experiences).toMatchObject([
			{ jobTitle: "Staff", startMonth: "2020-01" },
		]);

		type("experiences[0].endMonth", "2019-01");
		await waitForDebounce();
		expect(toast.add).toHaveBeenCalledTimes(2);
		expect(editor.stored().content.experiences).toMatchObject([
			{ endMonth: "2021-01" },
		]);
	});

	it("keeps an entry added while invalid and saves it with the next valid save", async () => {
		const editor = renderEditor({
			experiences: [experienceWith("2020-01", "2021-06")],
		});

		type("experiences[0].endMonth", "2019-01");
		await act(async () => {
			fireEvent.click(screen.getByRole("button", { name: "add experience" }));
		});
		await waitForDebounce();
		expect(editor.stored()).toBe(editor.initialCv);

		type("experiences[0].endMonth", "2021-07");
		await waitForDebounce();

		expect(editor.stored().content.experiences).toMatchObject([
			{ id: "exp-1", endMonth: "2021-07" },
			{ jobTitle: "" },
		]);
	});

	it("saves the CV title trimmed, outside the content, keeping the typed text", async () => {
		const editor = renderEditor();

		type(TITLE, "  Backend CV ");
		await waitForDebounce();

		expect(editor.stored().title).toBe("Backend CV");
		expect(editor.stored().content).not.toHaveProperty("title");
		expect(input(TITLE).value).toBe("  Backend CV ");
	});

	it.each([
		"",
		"   ",
	])("shows a required error for the title %j and blocks the whole save", async (blank) => {
		const editor = renderEditor();

		type(TITLE, blank);
		type("identity.firstName", "Grace");
		await waitForDebounce();

		expect(screen.getByText("createCv.titleRequired")).toBeTruthy();
		expect(editor.stored()).toBe(editor.initialCv);
	});

	it("saves a picked CV locale outside the content", async () => {
		const editor = renderEditor();
		expect(input(LOCALE).value).toBe("en");

		type(LOCALE, "fr");
		await waitForDebounce();

		expect(editor.stored().locale).toBe("fr");
		expect(editor.stored().content.identity).toMatchObject({
			firstName: "Ada",
		});
		expect(editor.stored().content).not.toHaveProperty("locale");
	});
});
