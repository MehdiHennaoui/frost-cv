import {
	BriefcaseIcon,
	FoldVerticalIcon,
	PlusIcon,
	UnfoldVerticalIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { useAppTranslation } from "@/shared/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Checkbox } from "@/shared/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/shared/ui/field";
import { IconTooltipButton } from "@/shared/ui/icon-tooltip-button";
import { useEntryCollapse } from "../../model/entries/use-entry-collapse";
import { useExpandEntryForHash } from "../../model/entries/use-expand-entry-for-hash";
import { useSectionEntries } from "../../model/entries/use-section-entries";
import {
	createEmptyExperience,
	experienceScanLabel,
} from "../../model/experiences/experience-fields";
import { useEditorForm } from "../../model/form/editor-form-context";
import { useLocationHash } from "../../model/nav/use-location-hash";
import { EditorBoundField } from "../editors/editor-bound-field";
import { CollapsibleEntryChrome } from "../entries/collapsible-entry-chrome";
import { EntryActions } from "../entries/entry-actions";
import { ReorderList } from "../entries/reorder-list";

type ExperiencesEditorProps = {
	reorder?: ReactNode;
};

const TEXT_FIELDS = ["jobTitle", "company", "location"] as const;

export function ExperiencesEditor({ reorder }: ExperiencesEditorProps) {
	const { t } = useAppTranslation();
	const form = useEditorForm();
	const { entries, addEntry, moveEntry, removeEntry } =
		useSectionEntries("experiences");
	const { isExpanded, toggle, expand, toggleAll } = useEntryCollapse();
	const hash = useLocationHash();
	useExpandEntryForHash(
		hash,
		(id) => entries.some((entry) => entry.id === id),
		expand,
	);
	const sectionName = t("cvEditor.section.experiences");
	const anyExpanded = entries.some((entry) => isExpanded(entry.id));

	return (
		<form.Field name="experiences" mode="array">
			{() => (
				<Card id="experiences" size="sm" data-section>
					<CardHeader className="flex flex-row items-center justify-between gap-2">
						<CardTitle className="flex min-w-0 items-center gap-2">
							<BriefcaseIcon aria-hidden className="size-4 shrink-0" />
							{sectionName}
						</CardTitle>
						<div className="flex shrink-0 items-center gap-1">
							<IconTooltipButton
								label={t("cvEditor.experiences.add")}
								onClick={() => {
									addEntry(createEmptyExperience(), expand);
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
								{t("cvEditor.experiences.empty")}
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
										scanLabel={experienceScanLabel(entry, index, sectionName)}
										expandLabel={t("cvEditor.entry.expand")}
										collapseLabel={t("cvEditor.entry.collapse")}
										actions={
											<EntryActions
												labels={{
													delete: t("cvEditor.experiences.delete"),
													deleteConfirm: {
														title: t("cvEditor.experiences.deleteTitle"),
														description: t(
															"cvEditor.experiences.deleteDescription",
															{
																title:
																	entry.jobTitle ||
																	entry.company ||
																	t("cvEditor.experiences.untitled"),
															},
														),
														cancelLabel: t("cvEditor.experiences.deleteCancel"),
														confirmLabel: t(
															"cvEditor.experiences.deleteConfirm",
														),
													},
													position: t("cvEditor.experiences.position"),
													positionOption: (position) =>
														t("cvEditor.experiences.positionOption", {
															n: position + 1,
														}),
													drag: t("cvEditor.experiences.drag"),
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
													name={`experiences[${index}].${name}`}
													id={`experience-${entry.id}-${name}`}
													label={t(`cvEditor.experiences.field.${name}`)}
												/>
											))}
											<EditorBoundField
												name={`experiences[${index}].startMonth`}
												id={`experience-${entry.id}-startMonth`}
												label={t("cvEditor.experiences.field.startMonth")}
												control="month"
											/>
											<Field orientation="horizontal">
												<Checkbox
													id={`experience-${entry.id}-isCurrent`}
													checked={entry.isCurrent}
													onCheckedChange={(checked) => {
														const isCurrent = checked === true;
														form.replaceFieldValue("experiences", index, {
															...entry,
															isCurrent,
															endMonth: isCurrent ? "" : entry.endMonth,
														});
													}}
												/>
												<FieldLabel
													htmlFor={`experience-${entry.id}-isCurrent`}
												>
													{t("cvEditor.experiences.field.isCurrent")}
												</FieldLabel>
											</Field>
											{!entry.isCurrent && (
												<EditorBoundField
													name={`experiences[${index}].endMonth`}
													id={`experience-${entry.id}-endMonth`}
													label={t("cvEditor.experiences.field.endMonth")}
													control="month"
												/>
											)}
											<EditorBoundField
												name={`experiences[${index}].description`}
												id={`experience-${entry.id}-description`}
												label={t("cvEditor.experiences.field.description")}
												control="richtext"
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
