import {
	FoldVerticalIcon,
	GraduationCapIcon,
	PlusIcon,
	UnfoldVerticalIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { useAppTranslation } from "@/shared/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { FieldGroup } from "@/shared/ui/field";
import { IconTooltipButton } from "@/shared/ui/icon-tooltip-button";
import {
	createEmptyEducation,
	educationScanLabel,
} from "../../model/education/education-fields";
import { useEntryCollapse } from "../../model/entries/use-entry-collapse";
import { useExpandEntryForHash } from "../../model/entries/use-expand-entry-for-hash";
import { useSectionEntries } from "../../model/entries/use-section-entries";
import { useEditorForm } from "../../model/form/editor-form-context";
import { useLocationHash } from "../../model/nav/use-location-hash";
import { EditorBoundField } from "../editors/editor-bound-field";
import { CollapsibleEntryChrome } from "../entries/collapsible-entry-chrome";
import { EntryActions } from "../entries/entry-actions";
import { ReorderList } from "../entries/reorder-list";

type EducationEditorProps = {
	reorder?: ReactNode;
};

const TEXT_FIELDS = ["degree", "school", "location"] as const;

export function EducationEditor({ reorder }: EducationEditorProps) {
	const { t } = useAppTranslation();
	const form = useEditorForm();
	const { entries, addEntry, moveEntry, removeEntry } =
		useSectionEntries("education");
	const { isExpanded, toggle, expand, toggleAll } = useEntryCollapse();
	const hash = useLocationHash();
	useExpandEntryForHash(
		hash,
		(id) => entries.some((entry) => entry.id === id),
		expand,
	);
	const sectionName = t("cvEditor.section.education");
	const anyExpanded = entries.some((entry) => isExpanded(entry.id));

	return (
		<form.Field name="education" mode="array">
			{() => (
				<Card id="education" size="sm" data-section>
					<CardHeader className="flex flex-row items-center justify-between gap-2">
						<CardTitle className="flex min-w-0 items-center gap-2">
							<GraduationCapIcon aria-hidden className="size-4 shrink-0" />
							{sectionName}
						</CardTitle>
						<div className="flex shrink-0 items-center gap-1">
							<IconTooltipButton
								label={t("cvEditor.education.add")}
								onClick={() => {
									addEntry(createEmptyEducation(), expand);
								}}
							>
								<PlusIcon />
							</IconTooltipButton>
							<IconTooltipButton
								label={
									anyExpanded
										? t("cvEditor.entry.collapseAll")
										: t("cvEditor.entry.expandAll")
								}
								onClick={() => toggleAll(entries.map((entry) => entry.id))}
							>
								{anyExpanded ? <FoldVerticalIcon /> : <UnfoldVerticalIcon />}
							</IconTooltipButton>
							{reorder}
						</div>
					</CardHeader>
					<CardContent className="space-y-4">
						{entries.length === 0 && (
							<p className="text-muted-foreground text-sm">
								{t("cvEditor.education.empty")}
							</p>
						)}
						{entries.length > 0 && (
							<ReorderList
								items={entries}
								onMove={moveEntry}
								renderItem={(entry, index, drag) => (
									<CollapsibleEntryChrome
										id={entry.id}
										expanded={isExpanded(entry.id)}
										onToggle={() => toggle(entry.id)}
										scanLabel={educationScanLabel(entry, index, sectionName)}
										expandLabel={t("cvEditor.entry.expand")}
										collapseLabel={t("cvEditor.entry.collapse")}
										actions={
											<EntryActions
												labels={{
													delete: t("cvEditor.education.delete"),
													deleteConfirm: {
														title: t("cvEditor.education.deleteTitle"),
														description: t(
															"cvEditor.education.deleteDescription",
															{
																title:
																	entry.degree ||
																	entry.school ||
																	t("cvEditor.education.untitled"),
															},
														),
														cancelLabel: t("cvEditor.education.deleteCancel"),
														confirmLabel: t("cvEditor.education.deleteConfirm"),
													},
													position: t("cvEditor.education.position"),
													positionOption: (position) =>
														t("cvEditor.education.positionOption", {
															n: position + 1,
														}),
													drag: t("cvEditor.education.drag"),
												}}
												index={index}
												count={entries.length}
												drag={drag}
												onMove={(toIndex) => moveEntry(entry.id, toIndex)}
												onDelete={() => removeEntry(entry.id)}
											/>
										}
									>
										<FieldGroup className="gap-3">
											{TEXT_FIELDS.map((name) => (
												<EditorBoundField
													key={name}
													name={`education[${index}].${name}`}
													id={`education-${entry.id}-${name}`}
													label={t(`cvEditor.education.field.${name}`)}
												/>
											))}
											<EditorBoundField
												name={`education[${index}].startMonth`}
												id={`education-${entry.id}-startMonth`}
												label={t("cvEditor.education.field.startMonth")}
												control="month"
											/>
											<EditorBoundField
												name={`education[${index}].endMonth`}
												id={`education-${entry.id}-endMonth`}
												label={t("cvEditor.education.field.endMonth")}
												control="month"
											/>
										</FieldGroup>
									</CollapsibleEntryChrome>
								)}
							/>
						)}
					</CardContent>
				</Card>
			)}
		</form.Field>
	);
}
