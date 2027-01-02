import { useState } from "react";

import {
	type CreateCvInput,
	type Cv,
	type CvImportPayload,
	createCvFromImport as createCvFromImportInDb,
	createCv as createCvInDb,
	cvExportFile,
	deleteCv as deleteCvInDb,
	duplicateCv as duplicateCvInDb,
	importLibraryCvs as importLibraryCvsInDb,
	type LibraryImportMode,
} from "@/entities/cv";
import { useAppTranslation } from "@/shared/i18n";
import { downloadTextFile } from "@/shared/lib/download-text-file";
import { useCvListNavigation } from "../model/use-cv-list-navigation";
import { CreateCvModal } from "./create-cv-modal";
import { CvSummary } from "./cv-summary";
import { DeleteCvConfirmModal } from "./delete-cv-confirm-modal";
import { LibraryActions } from "./library-actions";

type CvListPageProps = {
	cvs: Cv[];
	createCv?: (input: CreateCvInput) => Promise<Cv>;
	createCvFromImport?: (payload: CvImportPayload) => Promise<Cv>;
	importLibraryCvs?: (
		payloads: CvImportPayload[],
		mode: LibraryImportMode,
	) => Promise<Cv[]>;
	duplicateCv?: (sourceId: string, input: CreateCvInput) => Promise<Cv>;
	deleteCv?: (id: string) => Promise<void>;
	downloadFile?: (filename: string, text: string) => void;
};

export function CvListPage({
	cvs,
	createCv = createCvInDb,
	createCvFromImport = createCvFromImportInDb,
	importLibraryCvs = importLibraryCvsInDb,
	duplicateCv = duplicateCvInDb,
	deleteCv = deleteCvInDb,
	downloadFile = downloadTextFile,
}: CvListPageProps) {
	const { t } = useAppTranslation();
	const { onCreated, onDeleted } = useCvListNavigation();
	const [cvToDelete, setCvToDelete] = useState<Cv | null>(null);
	const [cvToDuplicate, setCvToDuplicate] = useState<Cv | null>(null);
	const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

	function handleRequestDelete(cv: Cv) {
		setCvToDelete(cv);
	}

	function handleRequestDuplicate(cv: Cv) {
		setCvToDuplicate(cv);
	}

	function handleDeleteOpenChange(open: boolean) {
		if (!open) {
			setCvToDelete(null);
		}
	}

	function handleDuplicateOpenChange(open: boolean) {
		if (!open) {
			setCvToDuplicate(null);
		}
	}

	function handleExport(cv: Cv) {
		const file = cvExportFile(cv);
		downloadFile(file.filename, file.text);
	}

	function handleSelectedChange(cvId: string, selected: boolean) {
		setSelectedIds((previous) => {
			const next = new Set(previous);
			if (selected) {
				next.add(cvId);
			} else {
				next.delete(cvId);
			}
			return next;
		});
	}

	async function handleDeleted(cvId: string) {
		handleSelectedChange(cvId, false);
		await onDeleted();
	}

	async function handleDuplicateSubmit(input: CreateCvInput) {
		if (!cvToDuplicate) {
			throw new Error("duplicateCv.sourceMissing");
		}
		return duplicateCv(cvToDuplicate.id, input);
	}

	return (
		<main className="mx-auto max-w-6xl overflow-y-auto p-4 md:p-8">
			<LibraryActions
				cvs={cvs}
				selectedIds={selectedIds}
				onSelectedIdsChange={setSelectedIds}
				createCv={createCv}
				createCvFromImport={createCvFromImport}
				importLibraryCvs={importLibraryCvs}
				downloadFile={downloadFile}
			/>

			{cvs.length === 0 ? (
				<p className="mt-6 text-muted-foreground">{t("cvList.empty")}</p>
			) : (
				<ul className="mt-6 grid gap-4 sm:grid-cols-2">
					{cvs.map((cv) => (
						<li key={cv.id} className="min-w-0">
							<CvSummary
								cv={cv}
								selected={selectedIds.has(cv.id)}
								onSelectedChange={(selected) => {
									handleSelectedChange(cv.id, selected);
								}}
								onDelete={handleRequestDelete}
								onDuplicate={handleRequestDuplicate}
								onExport={handleExport}
							/>
						</li>
					))}
				</ul>
			)}

			{cvToDuplicate && (
				<CreateCvModal
					key={cvToDuplicate.id}
					open
					onOpenChange={handleDuplicateOpenChange}
					variant="duplicate"
					defaultValues={{
						title: `${cvToDuplicate.title}${t("duplicateCv.titleSuffix")}`,
						locale: cvToDuplicate.locale,
					}}
					submitCv={handleDuplicateSubmit}
					onCreated={onCreated}
				/>
			)}

			{cvToDelete && (
				<DeleteCvConfirmModal
					open
					cvId={cvToDelete.id}
					cvTitle={cvToDelete.title}
					onOpenChange={handleDeleteOpenChange}
					deleteCv={deleteCv}
					onDeleted={() => handleDeleted(cvToDelete.id)}
				/>
			)}
		</main>
	);
}
