import { useAppTranslation } from "@/shared/i18n";
import { Card, CardContent } from "@/shared/ui/card";
import { EditorBoundField } from "../editors/editor-bound-field";

export function CvTitleForm() {
	const { t } = useAppTranslation();

	return (
		<Card size="sm">
			<CardContent>
				<EditorBoundField
					name="title"
					id="cv-title"
					label={t("cvEditor.cvTitle.label")}
				/>
			</CardContent>
		</Card>
	);
}
