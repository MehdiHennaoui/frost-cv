import { useState } from "react";

import {
	type Cv,
	type CvImportPayload,
	cvExportFile,
	replaceCvFromImport as replaceCvFromImportInDb,
} from "@/entities/cv";
import { downloadTextFile } from "@/shared/lib/download-text-file";
import { SidebarPortal } from "@/shared/lib/sidebar-portal";
import {
	EditorFormProvider,
	useHydrateEditorForm,
} from "../model/form/editor-form-context";
import {
	CvSavePendingProvider,
	useWithCvSavePending,
} from "../model/save/cv-save-pending";
import { useRefreshOnRouteDataChange } from "../model/save/use-refresh-on-route-data-change";
import { EntryDeleteConfirmProvider } from "./entries/entry-delete-confirm-context";
import { ReactPdfPreview } from "./preview/react-pdf-preview";
import { CvContentEditor } from "./shell/cv-content-editor";
import { ReplaceCvImportDialog } from "./shell/replace-cv-import-dialog";

type CvEditorPageProps = {
	cv: Cv;
	replaceCvFromImport?: (id: string, payload: CvImportPayload) => Promise<Cv>;
	downloadFile?: (filename: string, text: string) => void;
};

export function CvEditorPage({
	cv,
	replaceCvFromImport = replaceCvFromImportInDb,
	downloadFile = downloadTextFile,
}: CvEditorPageProps) {
	const [persistedCv, setPersistedCv] = useState(cv);
	const [isImportOpen, setIsImportOpen] = useState(false);
	const refreshOnRouteDataChange = useRefreshOnRouteDataChange(cv);

	function handlePersisted(next: Cv) {
		setPersistedCv(next);
		refreshOnRouteDataChange(next);
	}

	if (persistedCv.id !== cv.id) {
		setPersistedCv(cv);
	}

	return (
		<CvSavePendingProvider>
			<EditorFormProvider
				key={cv.id}
				cv={persistedCv.id === cv.id ? persistedCv : cv}
				onPersisted={handlePersisted}
			>
				<EntryDeleteConfirmProvider>
					<SidebarPortal>
						<CvContentEditor
							cv={persistedCv}
							onExport={() => {
								exportCv(persistedCv, downloadFile);
							}}
							onOpenImport={() => {
								setIsImportOpen(true);
							}}
							isImportOpen={isImportOpen}
						/>
					</SidebarPortal>
					<main className="flex min-h-0 flex-1 justify-center bg-muted/40 p-4 md:p-8">
						<ReactPdfPreview cv={persistedCv} />
					</main>
					<ReplaceCvImport
						cv={persistedCv}
						open={isImportOpen}
						onOpenChange={setIsImportOpen}
						replaceCvFromImport={replaceCvFromImport}
						onPersisted={handlePersisted}
					/>
				</EntryDeleteConfirmProvider>
			</EditorFormProvider>
		</CvSavePendingProvider>
	);
}

// Rendered inside the providers: it locks the editor while saving and reloads the form.
function ReplaceCvImport({
	cv,
	open,
	onOpenChange,
	replaceCvFromImport,
	onPersisted,
}: {
	cv: Cv;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	replaceCvFromImport: (id: string, payload: CvImportPayload) => Promise<Cv>;
	onPersisted: (cv: Cv) => void;
}) {
	const hydrateFromCv = useHydrateEditorForm();
	const withCvSavePending = useWithCvSavePending();

	return (
		<ReplaceCvImportDialog
			open={open}
			cvTitle={cv.title}
			onOpenChange={onOpenChange}
			replaceCvFromImport={(payload) =>
				withCvSavePending(() => replaceCvFromImport(cv.id, payload))
			}
			onReplaced={(next) => {
				hydrateFromCv(next);
				onPersisted(next);
			}}
		/>
	);
}

function exportCv(
	cv: Cv,
	downloadFile: (filename: string, text: string) => void,
) {
	const file = cvExportFile(cv);
	downloadFile(file.filename, file.text);
}
