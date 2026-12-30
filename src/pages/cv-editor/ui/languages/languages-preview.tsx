import { StyleSheet, Text, View } from "@react-pdf/renderer";

import type { Cv } from "@/entities/cv";
import { i18n } from "@/shared/i18n";
import { languagesOf } from "../../model/languages/language-fields";
import { previewStyles } from "../preview/preview-styles";

const styles = StyleSheet.create({
	row: {
		flexDirection: "row",
		alignItems: "flex-start",
	},
	bold: {
		fontWeight: "bold",
	},
});

/** Plain function (not a component) so react-pdf / tests see View/Text in the tree. */
export function languagesPreview(cv: Cv) {
	const cvT = i18n.getFixedT(cv.locale);
	const entries = languagesOf(cv.content);

	return (
		<View key="languages" style={previewStyles.section}>
			<Text style={previewStyles.sectionTitle}>
				{cvT("cvEditor.section.languages")}
			</Text>
			{entries.length === 0 && (
				<Text style={previewStyles.empty}>
					{cvT("cvEditor.preview.sectionEmpty")}
				</Text>
			)}
			{entries.map((entry) => (
				<View key={entry.id} style={styles.row}>
					<Text style={styles.bold}>
						{entry.language ? `${entry.language}: ` : ""}
					</Text>
					<Text>{entry.level}</Text>
				</View>
			))}
		</View>
	);
}
