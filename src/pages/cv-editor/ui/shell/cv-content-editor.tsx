import { DownloadIcon, FileUpIcon } from "lucide-react";
import { useEffect } from "react";

import type { Cv } from "@/entities/cv";
import { useAppTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { IconTooltipButton } from "@/shared/ui/icon-tooltip-button";
import { Spinner } from "@/shared/ui/spinner";
import { EditorForm } from "../../model/form/editor-form-context";
import {
	scrollToHashTarget,
	useLocationHash,
} from "../../model/nav/use-location-hash";
import { useIsCvSavePending } from "../../model/save/cv-save-pending";
import { IdentityEditor } from "../identity/identity-editor";
import { OrderedSectionsEditor } from "../sections/ordered-sections-editor";
import { CvSettingsForm } from "../settings/cv-settings-form";
import { BackToListLink } from "./back-to-list-link";
import { GoToCommand } from "./go-to-command";

export function CvContentEditor({
	cv,
	onExport,
	onOpenImport,
	isImportOpen,
}: {
	cv: Cv;
	onExport: () => void;
	onOpenImport: () => void;
	isImportOpen: boolean;
}) {
	const { t } = useAppTranslation();
	const isCvSavePending = useIsCvSavePending();
	const isLocked = isCvSavePending || isImportOpen;
	const hash = useLocationHash();

	useEffect(() => {
		if (!hash) {
			return;
		}
		scrollToHashTarget(hash);
	}, [hash]);

	return (
		<div className="flex h-full flex-col gap-3 p-2">
			<div className="flex items-start justify-between gap-2 px-2">
				<div className="min-w-0">
					<div className="flex h-4 items-center gap-1.5 text-muted-foreground text-xs">
						{isCvSavePending && (
							<output className="flex items-center gap-1.5">
								<Spinner aria-hidden className="size-3" role="presentation" />
								{t("cvEditor.saving")}
							</output>
						)}
					</div>
				</div>
				<div className="flex shrink-0 items-center gap-1">
					<BackToListLink />
					<GoToCommand content={cv.content} disabled={isLocked} />
					<IconTooltipButton
						label={t("cvExport.export")}
						disabled={isLocked}
						onClick={onExport}
					>
						<DownloadIcon />
					</IconTooltipButton>
					<IconTooltipButton
						label={t("cvExport.replace")}
						disabled={isLocked}
						onClick={onOpenImport}
					>
						<FileUpIcon />
					</IconTooltipButton>
				</div>
			</div>
			<div
				aria-busy={isImportOpen || undefined}
				className={cn("min-h-0 flex-1 space-y-4 overflow-y-auto px-2", {
					"opacity-60": isImportOpen,
				})}
				inert={isImportOpen || undefined}
			>
				<p className="font-medium text-xs">{t("cvEditor.edit.label")}</p>
				<EditorForm>
					<CvSettingsForm />
					<IdentityEditor />
					<OrderedSectionsEditor />
				</EditorForm>
			</div>
		</div>
	);
}
