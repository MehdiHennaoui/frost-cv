import { Document, Page } from "@react-pdf/renderer";

import type { Cv } from "@/entities/cv";
import {
	customSectionIdFromKey,
	cvDownloadStem,
	isCustomSectionKey,
	sectionOrderOf,
} from "@/entities/cv";
import { fullNameOf, identityOf } from "../../model/identity/identity-fields";
import { CustomSectionPreview } from "../custom-sections/custom-section-preview";
import { EducationPreview } from "../education/education-preview";
import { ExperiencesPreview } from "../experiences/experiences-preview";
import { IdentityPreview } from "../identity/identity-preview";
import { LanguagesPreview } from "../languages/languages-preview";
import { previewStyles as styles } from "./preview-styles";

type ReactPdfCanadianDocumentProps = {
	cv: Cv;
};

export function ReactPdfCanadianDocument({
	cv,
}: ReactPdfCanadianDocumentProps) {
	const fullName = fullNameOf(identityOf(cv.content));
	const order = sectionOrderOf(cv.content);

	return (
		<Document
			// react-pdf duplicates moved nodes when it updates in place, so rebuild on every save.
			key={cv.updatedAt}
			title={cvDownloadStem(cv)}
			author={fullName || undefined}
		>
			<Page size="LETTER" style={styles.page}>
				<IdentityPreview cv={cv} />

				{order
					.filter((key) => key !== "identity")
					.map((key) => {
						if (key === "experiences") {
							return <ExperiencesPreview key={key} cv={cv} />;
						}

						if (key === "education") {
							return <EducationPreview key={key} cv={cv} />;
						}

						if (key === "languages") {
							return <LanguagesPreview key={key} cv={cv} />;
						}

						if (isCustomSectionKey(key)) {
							return (
								<CustomSectionPreview
									key={key}
									cv={cv}
									sectionId={customSectionIdFromKey(key)}
								/>
							);
						}

						return null;
					})}
			</Page>
		</Document>
	);
}
