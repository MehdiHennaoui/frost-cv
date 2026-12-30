import { useRouter } from "@tanstack/react-router";
import { useRef } from "react";

import type { Cv } from "@/entities/cv";

/** The app header and the Library list read the title and CV locale from route loaders. */
export function useRefreshOnRouteDataChange(cv: Cv): (persisted: Cv) => void {
	const router = useRouter();
	// A ref, not state: the unmount flush reports its save after the editor is gone.
	const shown = useRef({ title: cv.title, locale: cv.locale });

	return ({ title, locale }) => {
		if (title === shown.current.title && locale === shown.current.locale) {
			return;
		}
		shown.current = { title, locale };
		void router.invalidate();
	};
}
