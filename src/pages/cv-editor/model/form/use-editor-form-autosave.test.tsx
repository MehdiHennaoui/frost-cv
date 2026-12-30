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

import { type Cv, createEmptyCvContent } from "@/entities/cv";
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

const FIELDS = ["title", "identity.firstName", "identity.lastName"] as const;

function Fields() {
	const form = useEditorForm();

	return FIELDS.map((name) => (
		<form.Field key={name} name={name}>
			{(field) => (
				<input
					aria-label={name}
					value={field.state.value}
					onBlur={field.handleBlur}
					onChange={(event) => field.handleChange(event.target.value)}
				/>
			)}
		</form.Field>
	));
}

/** Feeds each saved CV back into the provider, as the editor page does. */
function Editor({ initialCv }: { initialCv: Cv }) {
	const [cv, setCv] = useState(initialCv);

	return (
		<EditorFormProvider cv={cv} onPersisted={setCv}>
			<EditorForm>
				<Fields />
			</EditorForm>
		</EditorFormProvider>
	);
}

function renderEditor() {
	const initialCv: Cv = {
		id: "cv-1",
		title: "Frontend CV",
		locale: "en",
		content: {
			...createEmptyCvContent(),
			identity: { firstName: "Ada" },
		},
		createdAt: 1,
		updatedAt: 1,
	};
	let stored = initialCv;
	const pendingSaves: (() => void)[] = [];
	let holdSaves = false;
	saveCvMock.mockImplementation(
		(next: Cv) =>
			new Promise<Cv>((resolve) => {
				const commit = () => {
					stored = next;
					resolve(next);
				};
				if (holdSaves) {
					pendingSaves.push(commit);
				} else {
					commit();
				}
			}),
	);

	const view = render(<Editor initialCv={initialCv} />);

	return {
		...view,
		stored: () => stored,
		holdSaves() {
			holdSaves = true;
		},
		async releaseSaves() {
			holdSaves = false;
			await act(async () => {
				for (const commit of pendingSaves.splice(0)) {
					commit();
				}
			});
		},
	};
}

function type(label: (typeof FIELDS)[number], value: string) {
	fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

async function waitForDebounce() {
	await act(() => vi.advanceTimersByTimeAsync(1000));
}

beforeEach(() => {
	vi.useFakeTimers({
		toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"],
	});
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	saveCvMock.mockReset();
});

describe("editor form autosave", () => {
	it("stores the reverted value when the user reverts during a save", async () => {
		const editor = renderEditor();
		editor.holdSaves();

		type("identity.firstName", "X");
		await waitForDebounce();
		type("identity.firstName", "Ada");
		await waitForDebounce();
		await editor.releaseSaves();

		expect(editor.stored().content.identity).toMatchObject({
			firstName: "Ada",
		});
	});

	it("does not save when flushing with no change", async () => {
		const editor = renderEditor();

		await act(async () => {
			fireEvent.blur(screen.getByLabelText("identity.firstName"));
		});
		await act(async () => {
			editor.unmount();
		});

		expect(saveCvMock).not.toHaveBeenCalled();
	});
});
