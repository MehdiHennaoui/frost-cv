import { Text, View } from "@react-pdf/renderer";

import type { Cv } from "@/entities/cv";
import { i18n } from "@/shared/i18n";
import { fullNameOf, identityOf } from "../../model/identity/identity-fields";
import { previewStyles as styles } from "../preview/preview-styles";
import { tipTapHtmlToReactPdf } from "../preview/tiptap-html-to-react-pdf";

export function IdentityPreview({ cv }: { cv: Cv }) {
	const cvT = i18n.getFixedT(cv.locale);
	const identity = identityOf(cv.content);
	const contacts = [
		identity.email,
		identity.phone,
		identity.postalCode,
		identity.linkedin,
		identity.github,
		identity.website,
	].filter(Boolean);
	const description = tipTapHtmlToReactPdf(identity.description);

	return (
		<View style={styles.header}>
			<View style={styles.headerCentered}>
				<Text style={styles.name}>
					{fullNameOf(identity) || cvT("cvEditor.preview.unnamed")}
				</Text>
				{identity.jobTitle && (
					<Text style={styles.jobTitle}>{identity.jobTitle}</Text>
				)}
				{contacts.length > 0 && (
					<Text style={styles.contacts}>{contacts.join(" | ")}</Text>
				)}
			</View>
			{description && <View style={styles.description}>{description}</View>}
		</View>
	);
}
