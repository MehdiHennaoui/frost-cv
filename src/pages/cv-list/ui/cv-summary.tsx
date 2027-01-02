import { CopyIcon, DownloadIcon, Trash2Icon } from "lucide-react";

import type { Cv } from "@/entities/cv";
import { useAppTranslation, useUiLocale } from "@/shared/i18n";
import { formatUpdatedAt } from "@/shared/lib/timestamp";
import {
	Card,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/shared/ui/card";
import { Checkbox } from "@/shared/ui/checkbox";
import { IconTooltipButton } from "@/shared/ui/icon-tooltip-button";
import { Link } from "@/shared/ui/link";

export function CvSummary({
	cv,
	selected,
	onSelectedChange,
	onDelete,
	onDuplicate,
	onExport,
}: {
	cv: Cv;
	selected: boolean;
	onSelectedChange: (selected: boolean) => void;
	onDelete: (cv: Cv) => void;
	onDuplicate: (cv: Cv) => void;
	onExport: (cv: Cv) => void;
}) {
	const { t } = useAppTranslation();
	const uiLocale = useUiLocale();
	const updatedAt =
		formatUpdatedAt(cv.updatedAt, uiLocale) ?? t("cvList.unknownDate");

	function handleDelete() {
		onDelete(cv);
	}

	function handleDuplicate() {
		onDuplicate(cv);
	}

	function handleExport() {
		onExport(cv);
	}

	const selectLabel = t("cvList.selectNamed", { title: cv.title });
	const duplicateLabel = t("cvList.duplicateNamed", { title: cv.title });
	const exportLabel = t("cvList.exportNamed", { title: cv.title });
	const deleteLabel = t("cvList.deleteNamed", { title: cv.title });

	return (
		<Card size="sm" className="h-full">
			<CardHeader className="relative">
				<div className="relative z-10 flex items-start gap-2">
					<Checkbox
						className="z-20"
						checked={selected}
						aria-label={selectLabel}
						onCheckedChange={(checked) => {
							onSelectedChange(checked === true);
						}}
					/>
					<div className="min-w-0 flex-1">
						<CardTitle className="min-w-0 break-words">
							<Link
								to="/cvs/$cvId"
								params={{ cvId: cv.id }}
								className="rounded-sm outline-none after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:ring-2 focus-visible:ring-ring"
							>
								{cv.title}
							</Link>
						</CardTitle>
						<CardDescription className="pointer-events-none">
							{t("cvList.meta", { locale: cv.locale, updatedAt })}
						</CardDescription>
					</div>
				</div>
			</CardHeader>
			<CardFooter className="relative z-10 mt-auto justify-end gap-1">
				<IconTooltipButton
					label={duplicateLabel}
					variant="ghost"
					onClick={handleDuplicate}
				>
					<CopyIcon aria-hidden />
				</IconTooltipButton>
				<IconTooltipButton
					label={exportLabel}
					variant="ghost"
					onClick={handleExport}
				>
					<DownloadIcon aria-hidden />
				</IconTooltipButton>
				<IconTooltipButton
					label={deleteLabel}
					variant="ghost"
					onClick={handleDelete}
				>
					<Trash2Icon aria-hidden />
				</IconTooltipButton>
			</CardFooter>
		</Card>
	);
}
