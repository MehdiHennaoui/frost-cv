import { Text, View } from "@react-pdf/renderer";

import { previewStyles as styles } from "./preview-styles";

/** Prefer filling leftover page space over moving a whole block (react-pdf default is 2). */
const flowText = { orphans: 1, widows: 1 } as const;

export function EntryHeading({
	title,
	range,
	subtitle,
}: {
	title: string;
	range: string;
	subtitle: string;
}) {
	return (
		<View style={styles.entryRow} wrap={false}>
			<View style={styles.entryTitleWrap}>
				<Text style={styles.entryTitle} {...flowText}>
					{title}
					{subtitle && (
						<>
							{" "}
							<Text style={styles.entrySubtitle}>{subtitle}</Text>
						</>
					)}
				</Text>
			</View>
			{range && (
				<Text style={styles.muted} {...flowText}>
					{range}
				</Text>
			)}
		</View>
	);
}
