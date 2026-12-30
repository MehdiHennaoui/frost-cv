import { useAppTranslation } from "@/shared/i18n";
import { buttonVariants } from "@/shared/ui/button";
import { Link } from "@/shared/ui/link";

export function NotFoundPage() {
	const { t } = useAppTranslation();

	return (
		<div className="flex h-full flex-col items-center justify-center gap-6 p-6 text-center">
			<div
				aria-hidden
				className="flex aspect-[8.5/11] w-36 shrink-0 items-center justify-center rounded-sm border bg-card shadow-md"
			>
				<span className="font-bold text-5xl text-muted-foreground tracking-tight">
					404
				</span>
			</div>
			<div className="flex max-w-md flex-col gap-2">
				<h2 className="text-balance font-semibold text-xl">
					{t("notFound.heading")}
				</h2>
				<p className="text-balance text-muted-foreground text-sm">
					{t("notFound.hint")}
				</p>
			</div>
			<Link to="/" className={buttonVariants()}>
				{t("notFound.home")}
			</Link>
		</div>
	);
}
