import {
	DownloadIcon,
	FileUpIcon,
	FolderDownIcon,
	FolderUpIcon,
	ListChecksIcon,
	ListXIcon,
	PlusIcon,
} from "lucide-react";
import { useState } from "react";

import {
	type CreateCvInput,
	type Cv,
	type CvImportPayload,
	type LibraryImportMode,
	libraryExportFile,
} from "@/entities/cv";
import { useAppTranslation } from "@/shared/i18n";
import { Button } from "@/shared/ui/button";
import { useCvListNavigation } from "../model/use-cv-list-navigation";
import { CreateCvModal } from "./create-cv-modal";
import { ImportCvModal } from "./import-cv-modal";
import { ImportLibraryModal } from "./import-library-modal";

type LibraryActionsProps = {
	cvs: Cv[];
	selectedIds: Set<string>;
	onSelectedIdsChange: (selectedIds: Set<string>) => void;
	createCv: (input: CreateCvInput) => Promise<Cv>;
	createCvFromImport: (payload: CvImportPayload) => Promise<Cv>;
	importLibraryCvs: (
		payloads: CvImportPayload[],
		mode: LibraryImportMode,
	) => Promise<Cv[]>;
	downloadFile: (filename: string, text: string) => void;
};

export function LibraryActions({
	cvs,
	selectedIds,
	onSelectedIdsChange,
	createCv,
	createCvFromImport,
	importLibraryCvs,
	downloadFile,
}: LibraryActionsProps) {
	const { t } = useAppTranslation();
	const { onCreated, onLibraryImported } = useCvListNavigation();
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [isImportOpen, setIsImportOpen] = useState(false);
	const [isImportLibraryOpen, setIsImportLibraryOpen] = useState(false);

	const allSelected = cvs.length > 0 && selectedIds.size === cvs.length;

	function handleOpenCreate() {
		setIsCreateOpen(true);
	}

	function handleOpenImport() {
		setIsImportOpen(true);
	}

	function handleOpenImportLibrary() {
		setIsImportLibraryOpen(true);
	}

	function handleToggleSelectAll() {
		if (allSelected) {
			onSelectedIdsChange(new Set());
			return;
		}
		onSelectedIdsChange(new Set(cvs.map((cv) => cv.id)));
	}

	async function handleLibraryImported(mode: LibraryImportMode) {
		if (mode === "replace") {
			onSelectedIdsChange(new Set());
		}
		await onLibraryImported();
	}

	function handleExportAll() {
		exportCvs(cvs);
	}

	function handleExportSelected() {
		exportCvs(cvs.filter((cv) => selectedIds.has(cv.id)));
	}

	function exportCvs(exported: Cv[]) {
		const file = libraryExportFile(exported);
		downloadFile(file.filename, file.text);
		onSelectedIdsChange(new Set());
	}

	return (
		<>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex flex-wrap gap-2">
					{cvs.length > 0 && (
						<Button
							type="button"
							variant="outline"
							onClick={handleToggleSelectAll}
						>
							{allSelected ? (
								<ListXIcon data-icon="inline-start" />
							) : (
								<ListChecksIcon data-icon="inline-start" />
							)}
							{allSelected ? t("cvList.clearSelection") : t("cvList.selectAll")}
						</Button>
					)}
					<Button
						type="button"
						variant="outline"
						disabled={selectedIds.size === 0}
						onClick={handleExportSelected}
					>
						<DownloadIcon data-icon="inline-start" />
						{t("cvList.exportSelected")}
					</Button>
					<Button
						type="button"
						variant="outline"
						disabled={cvs.length === 0}
						onClick={handleExportAll}
					>
						<FolderDownIcon data-icon="inline-start" />
						{t("cvList.exportAll")}
					</Button>
				</div>
				<div className="flex flex-wrap gap-2">
					<Button
						type="button"
						variant="outline"
						onClick={handleOpenImportLibrary}
					>
						<FolderUpIcon data-icon="inline-start" />
						{t("cvList.importLibrary")}
					</Button>
					<Button type="button" variant="outline" onClick={handleOpenImport}>
						<FileUpIcon data-icon="inline-start" />
						{t("cvList.import")}
					</Button>
					<Button type="button" onClick={handleOpenCreate}>
						<PlusIcon data-icon="inline-start" />
						{t("cvList.create")}
					</Button>
				</div>
			</div>

			<CreateCvModal
				open={isCreateOpen}
				onOpenChange={setIsCreateOpen}
				submitCv={createCv}
				onCreated={onCreated}
			/>

			<ImportCvModal
				open={isImportOpen}
				onOpenChange={setIsImportOpen}
				createCvFromImport={createCvFromImport}
				onCreated={onCreated}
			/>

			<ImportLibraryModal
				open={isImportLibraryOpen}
				onOpenChange={setIsImportLibraryOpen}
				importLibraryCvs={importLibraryCvs}
				onImported={handleLibraryImported}
			/>
		</>
	);
}
