import { GripVerticalIcon, Trash2Icon } from "lucide-react";

import { IconTooltipButton } from "@/shared/ui/icon-tooltip-button";
import {
	type EntryDeleteConfirm,
	useEntryDeleteConfirm,
} from "./entry-delete-confirm-context";
import { PositionMenu } from "./position-menu";
import type { ReorderDragHandle } from "./reorder-list";

type EntryActionsProps = {
	labels: {
		delete: string;
		deleteConfirm: Omit<EntryDeleteConfirm, "onConfirm">;
		position: string;
		positionOption: (position: number) => string;
		drag: string;
	};
	index: number;
	count: number;
	drag: ReorderDragHandle;
	onMove: (toIndex: number) => void;
	onDelete: () => void;
};

export function EntryActions({
	labels,
	index,
	count,
	drag,
	onMove,
	onDelete,
}: EntryActionsProps) {
	const { requestEntryDelete } = useEntryDeleteConfirm();

	return (
		<>
			<IconTooltipButton
				label={labels.delete}
				onClick={() => {
					requestEntryDelete({ ...labels.deleteConfirm, onConfirm: onDelete });
				}}
			>
				<Trash2Icon />
			</IconTooltipButton>
			<PositionMenu
				label={labels.position}
				index={index}
				count={count}
				onMove={onMove}
				optionLabel={labels.positionOption}
			/>
			<IconTooltipButton
				label={labels.drag}
				{...drag.attributes}
				{...drag.listeners}
			>
				<GripVerticalIcon />
			</IconTooltipButton>
		</>
	);
}
