import { Text, View } from "@react-pdf/renderer";
import { Fragment } from "react";

import type { Cv } from "@/entities/cv";
import { i18n } from "@/shared/i18n";
import {
	experienceDateRangeLabel,
	experiencesOf,
} from "../../model/experiences/experience-fields";
import { EntryHeading } from "../preview/entry-heading";
import { previewStyles } from "../preview/preview-styles";
import { tipTapHtmlToReactPdf } from "../preview/tiptap-html-to-react-pdf";

export function ExperiencesPreview({ cv }: { cv: Cv }) {
	const cvT = i18n.getFixedT(cv.locale);
	const entries = experiencesOf(cv.content);

	return (
		<View style={previewStyles.section}>
			<Text style={previewStyles.sectionTitle}>
				{cvT("cvEditor.section.experiences")}
			</Text>
			{entries.length === 0 && (
				<Text style={previewStyles.empty}>
					{cvT("cvEditor.preview.sectionEmpty")}
				</Text>
			)}
			{entries.map((entry) => (
				<Fragment key={entry.id}>
					<EntryHeading
						title={entry.jobTitle || cvT("cvEditor.experiences.untitled")}
						range={experienceDateRangeLabel(
							entry,
							cv.locale,
							cvT("cvEditor.preview.present"),
						)}
						subtitle={[entry.company, entry.location]
							.filter(Boolean)
							.join(", ")}
					/>
					{tipTapHtmlToReactPdf(entry.description)}
					<View style={previewStyles.entryGap} break />
				</Fragment>
			))}
		</View>
	);
}
