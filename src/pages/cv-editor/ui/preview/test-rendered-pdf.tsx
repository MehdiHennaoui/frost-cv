import { pdf } from "@react-pdf/renderer";

import type { Cv } from "@/entities/cv";
import { ReactPdfCanadianDocument } from "./react-pdf-canadian-document";

/** Test helper: renders the CV with react-pdf and reads what ends up in the document. */
export function renderPdf(cv: Cv) {
	const instance = pdf(<ReactPdfCanadianDocument cv={cv} />);

	return {
		update: (next: Cv) =>
			instance.updateContainer(<ReactPdfCanadianDocument cv={next} />),
		texts: () => textsOf(instance.container.document),
		toBlob: () => instance.toBlob(),
	};
}

type PdfNode = { value?: string; children?: PdfNode[] };

function textsOf(node: PdfNode): string[] {
	if (typeof node.value === "string") {
		return [node.value];
	}
	return (node.children ?? []).flatMap(textsOf);
}
