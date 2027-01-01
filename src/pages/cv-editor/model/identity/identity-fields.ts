import { type CvContent, EMPTY_IDENTITY, type Identity } from "@/entities/cv";
import { readEntry } from "../entries/entry-list";

export function identityOf(content: CvContent): Identity {
	return readEntry(content.identity, EMPTY_IDENTITY);
}

export function fullNameOf({ firstName, lastName }: Identity): string {
	return [firstName, lastName].filter(Boolean).join(" ");
}
