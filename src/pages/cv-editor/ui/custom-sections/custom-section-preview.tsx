import { Text, View } from "@react-pdf/renderer";

import type { Cv } from "@/entities/cv";
import { i18n } from "@/shared/i18n";
import {
	customSectionOf,
	customSectionTitle,
} from "../../model/custom-sections/custom-section-fields";
import { previewStyles as styles } from "../preview/preview-styles";
import { tipTapHtmlToReactPdf } from "../preview/tiptap-html-to-react-pdf";

export function CustomSectionPreview({
	cv,
	sectionId,
}: {
	cv: Cv;
	sectionId: string;
}) {
	const cvT = i18n.getFixedT(cv.locale);
	const section = customSectionOf(cv.content, sectionId);

	if (!section) {
		return null;
	}

	const body = tipTapHtmlToReactPdf(section.description);

	return (
		<View style={styles.section}>
			<Text style={styles.sectionTitle}>
				{customSectionTitle(section, cvT("cvEditor.customs.untitled"))}
			</Text>
			{body ?? (
				<Text style={styles.empty}>{cvT("cvEditor.preview.sectionEmpty")}</Text>
			)}
		</View>
	);
}
