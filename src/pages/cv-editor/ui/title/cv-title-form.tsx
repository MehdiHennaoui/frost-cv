import { FileTextIcon } from "lucide-react";

import { useAppTranslation } from "@/shared/i18n";
import { Card, CardContent } from "@/shared/ui/card";
import { EditorBoundField } from "../editors/editor-bound-field";

export function CvTitleForm() {
	const { t } = useAppTranslation();

	return (
		<Card id="cv-title" size="sm">
			<CardContent>
				<EditorBoundField
					name="title"
					id="cv-title-input"
					label={
						<>
							<FileTextIcon aria-hidden className="size-4 shrink-0" />
							{t("cvEditor.cvTitle.label")}
						</>
					}
				/>
			</CardContent>
		</Card>
	);
}
