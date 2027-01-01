import { Text, View } from "@react-pdf/renderer";
import { Fragment } from "react";

import type { Cv } from "@/entities/cv";
import { i18n } from "@/shared/i18n";
import {
	educationDateRangeLabel,
	educationOf,
} from "../../model/education/education-fields";
import { EntryHeading } from "../preview/entry-heading";
import { previewStyles } from "../preview/preview-styles";

export function EducationPreview({ cv }: { cv: Cv }) {
	const cvT = i18n.getFixedT(cv.locale);
	const entries = educationOf(cv.content);

	return (
		<View style={previewStyles.section}>
			<Text style={previewStyles.sectionTitle}>
				{cvT("cvEditor.section.education")}
			</Text>
			{entries.length === 0 && (
				<Text style={previewStyles.empty}>
					{cvT("cvEditor.preview.sectionEmpty")}
				</Text>
			)}
			{entries.map((entry) => (
				<Fragment key={entry.id}>
					<EntryHeading
						title={entry.degree || cvT("cvEditor.education.untitled")}
						range={educationDateRangeLabel(entry, cv.locale)}
						subtitle={[entry.school, entry.location].filter(Boolean).join(", ")}
					/>
					<View style={previewStyles.entryGap} />
				</Fragment>
			))}
		</View>
	);
}
