import { SettingsIcon } from "lucide-react";

import { cvLocaleSchema } from "@/entities/cv";
import { APP_LOCALES, useAppTranslation } from "@/shared/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import {
	Field,
	FieldDescription,
	FieldGroup,
	FieldLabel,
} from "@/shared/ui/field";
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select";
import { useEditorForm } from "../../model/form/editor-form-context";
import { EditorBoundField } from "../editors/editor-bound-field";

export function CvSettingsForm() {
	const { t } = useAppTranslation();
	const form = useEditorForm();

	return (
		<Card id="cv-settings" size="sm">
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<SettingsIcon aria-hidden className="size-4 shrink-0" />
					{t("cvEditor.settings.heading")}
				</CardTitle>
			</CardHeader>
			<CardContent>
				<FieldGroup className="gap-3">
					<EditorBoundField
						name="title"
						id="cv-title-input"
						label={t("cvEditor.settings.titleLabel")}
					/>
					<form.Field name="locale">
						{(field) => (
							<Field>
								<FieldLabel htmlFor="cv-locale-select">
									{t("cvEditor.settings.localeLabel")}
								</FieldLabel>
								<NativeSelect
									id="cv-locale-select"
									name={field.name}
									className="w-full"
									aria-describedby="cv-locale-hint"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(event) =>
										field.handleChange(cvLocaleSchema.parse(event.target.value))
									}
								>
									{APP_LOCALES.map((locale) => (
										<NativeSelectOption key={locale} value={locale}>
											{t(`cvLocale.option.${locale}`)}
										</NativeSelectOption>
									))}
								</NativeSelect>
								<FieldDescription id="cv-locale-hint">
									{t("cvEditor.settings.localeHint")}
								</FieldDescription>
							</Field>
						)}
					</form.Field>
				</FieldGroup>
			</CardContent>
		</Card>
	);
}
