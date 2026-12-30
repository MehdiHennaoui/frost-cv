import { StyleSheet } from "@react-pdf/renderer";

import { space, text } from "./pdf-text";

export const previewStyles = StyleSheet.create({
	page: {
		...text("sm"),
		paddingTop: space[4],
		paddingBottom: space[4],
		paddingHorizontal: space[4],
		fontFamily: "Helvetica",
		color: "#000",
	},
	header: {
		marginBottom: space[4],
	},
	headerCentered: {
		alignItems: "center",
		marginBottom: space[2],
	},
	name: {
		...text("2xl"),
		fontFamily: "Helvetica-Bold",
		letterSpacing: -0.3,
		marginBottom: space[1],
		textAlign: "center",
	},
	jobTitle: {
		...text("base"),
		marginBottom: space[1],
		textAlign: "center",
	},
	contacts: {
		...text("xs"),
		color: "#404040",
		textAlign: "center",
	},
	description: {
		marginTop: 0,
		marginBottom: 0,
	},
	section: {
		marginBottom: space[2],
	},
	sectionTitle: {
		...text("sm"),
		fontFamily: "Helvetica-Bold",
		borderBottomWidth: 1,
		borderBottomColor: "#000",
		paddingBottom: space[1],
		marginBottom: space[3],
	},
	entryGap: {
		height: space[1],
	},
	entryRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
		marginBottom: 2,
	},
	entryTitleWrap: {
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		paddingRight: space[3],
	},
	entryTitle: {
		...text("sm"),
		fontFamily: "Helvetica-Bold",
	},
	entrySubtitle: {
		...text("xs"),
		fontFamily: "Helvetica",
		color: "#525252",
	},
	muted: {
		...text("sm"),
		color: "#525252",
		flexShrink: 0,
	},
	empty: {
		...text("xs"),
		color: "#737373",
	},
	row: {
		flexDirection: "row",
		alignItems: "flex-start",
	},
	bold: {
		fontWeight: "bold",
	},
});
