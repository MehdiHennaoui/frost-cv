import type {
	DraggableAttributes,
	DraggableSyntheticListeners,
} from "@dnd-kit/core";
import { GripVerticalIcon, PlusIcon } from "lucide-react";
import type { ReactNode } from "react";
import { flushSync } from "react-dom";

import {
	customSectionIdFromKey,
	isCustomSectionKey,
	type SectionKey,
	sectionOrderOf,
} from "@/entities/cv";
import { useAppTranslation } from "@/shared/i18n";
import { Button } from "@/shared/ui/button";
import { IconTooltipButton } from "@/shared/ui/icon-tooltip-button";
import {
	addCustomSection,
	customSectionsOf,
} from "../../model/custom-sections/custom-section-fields";
import { focusFirstInput } from "../../model/focus/focus-first-input";
import {
	useEditorForm,
	useEditorValues,
} from "../../model/form/editor-form-context";
import { useIsCvSavePending } from "../../model/save/cv-save-pending";
import { moveSection } from "../../model/sections/section-order";
import { CustomSectionEditor } from "../custom-sections/custom-section-editor";
import { EducationEditor } from "../education/education-editor";
import { PositionMenu } from "../entries/position-menu";
import { ReorderList } from "../entries/reorder-list";
import { ExperiencesEditor } from "../experiences/experiences-editor";
import { LanguagesEditor } from "../languages/languages-editor";

type MovableSectionKey = Exclude<SectionKey, "identity">;

export function OrderedSectionsEditor() {
	const { t } = useAppTranslation();
	const form = useEditorForm();
	const isCvSavePending = useIsCvSavePending();
	const order = useEditorValues().sectionOrder.filter(
		(key): key is MovableSectionKey => key !== "identity",
	);

	function persistSectionOrder(key: MovableSectionKey, toIndex: number) {
		const content = moveSection(form.state.values, key, toIndex);
		if (content === form.state.values) {
			return;
		}
		form.setFieldValue("sectionOrder", sectionOrderOf(content));
	}

	function handleAddCustomSection() {
		const { content, section } = addCustomSection(form.state.values);
		flushSync(() => {
			form.setFieldValue("customSections", customSectionsOf(content));
			form.setFieldValue("sectionOrder", sectionOrderOf(content));
		});
		focusFirstInput(section.id);
	}

	// The form autosave listener only fires for a mounted field.
	return (
		<form.Field name="sectionOrder">
			{() => (
				<div className="flex flex-col gap-4">
					<ReorderList
						items={order.map((id) => ({ id }))}
						onMove={(id, toIndex) => {
							const key = order.find((item) => item === id);
							if (!key) {
								return;
							}
							persistSectionOrder(key, toIndex);
						}}
						renderItem={(item, index, drag) => (
							<SectionEditor
								sectionKey={item.id}
								reorder={
									<SectionReorderControls
										index={index}
										count={order.length}
										disabled={isCvSavePending}
										onMove={(toIndex) => {
											persistSectionOrder(item.id, toIndex);
										}}
										dragAttributes={drag.attributes}
										dragListeners={drag.listeners}
									/>
								}
							/>
						)}
					/>
					<Button
						type="button"
						size="sm"
						variant="outline"
						disabled={isCvSavePending}
						onClick={handleAddCustomSection}
					>
						<PlusIcon data-icon="inline-start" />
						{t("cvEditor.customs.add")}
					</Button>
				</div>
			)}
		</form.Field>
	);
}

function SectionEditor({
	sectionKey,
	reorder,
}: {
	sectionKey: MovableSectionKey;
	reorder: ReactNode;
}) {
	if (sectionKey === "experiences") {
		return <ExperiencesEditor reorder={reorder} />;
	}
	if (sectionKey === "education") {
		return <EducationEditor reorder={reorder} />;
	}
	if (sectionKey === "languages") {
		return <LanguagesEditor reorder={reorder} />;
	}
	if (isCustomSectionKey(sectionKey)) {
		return (
			<CustomSectionEditor
				sectionId={customSectionIdFromKey(sectionKey)}
				reorder={reorder}
			/>
		);
	}
	return null;
}

function SectionReorderControls({
	index,
	count,
	onMove,
	dragAttributes,
	dragListeners,
	disabled = false,
}: {
	index: number;
	count: number;
	onMove: (toIndex: number) => void;
	dragAttributes: DraggableAttributes;
	dragListeners: DraggableSyntheticListeners | undefined;
	disabled?: boolean;
}) {
	const { t } = useAppTranslation();

	return (
		<>
			<PositionMenu
				label={t("cvEditor.sections.position")}
				index={index}
				count={count}
				disabled={disabled}
				onMove={onMove}
				optionLabel={(position) =>
					t("cvEditor.sections.positionOption", { n: position + 1 })
				}
			/>
			<IconTooltipButton
				label={t("cvEditor.sections.drag")}
				{...dragAttributes}
				{...dragListeners}
				disabled={disabled}
			>
				<GripVerticalIcon />
			</IconTooltipButton>
		</>
	);
}
