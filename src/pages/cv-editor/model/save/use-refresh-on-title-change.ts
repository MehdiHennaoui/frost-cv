import { useRouter } from "@tanstack/react-router";
import { useRef } from "react";

import type { Cv } from "@/entities/cv";

/** The app header and the Library list read the title from route loaders. */
export function useRefreshOnTitleChange(cv: Cv): (persisted: Cv) => void {
	const router = useRouter();
	// A ref, not state: the unmount flush reports its save after the editor is gone.
	const title = useRef(cv.title);

	return (persisted) => {
		if (persisted.title === title.current) {
			return;
		}
		title.current = persisted.title;
		void router.invalidate();
	};
}
