import { useRouterState } from "@tanstack/react-router";
import type { CSSProperties } from "react";

import {
	UiLocaleSwitch,
	useAppTranslation,
	useStoredUiLocale,
} from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import {
	SidebarPortalProvider,
	useSidebarPortalHost,
} from "@/shared/lib/sidebar-portal";
import {
	Sidebar,
	SidebarContent,
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "@/shared/ui/sidebar";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/shared/ui/tooltip";
import { ModeToggle } from "./mode-toggle";
import { resolveRoutePageTitle } from "./route-page-titles";

type AppLayoutProps = {
	children: React.ReactNode;
};

export function AppLayout({ children }: AppLayoutProps) {
	return (
		<SidebarPortalProvider>
			<AppShell>{children}</AppShell>
		</SidebarPortalProvider>
	);
}

function AppShell({ children }: { children: React.ReactNode }) {
	useStoredUiLocale();
	const { t } = useAppTranslation();
	const { setHost } = useSidebarPortalHost();
	const isNotFound = useIsNotFound();
	const isCvEditorRoute = useIsCvEditorRoute();
	const isCvEditor = isCvEditorRoute && !isNotFound;
	const title = useRoutePageTitle(isNotFound);
	const toggleSidebarLabel = t("appLayout.toggleSidebar");

	return (
		<TooltipProvider>
			<SidebarProvider
				key={isCvEditor ? "cv-editor" : "default"}
				defaultOpen={isCvEditor}
				className={cn("min-h-dvh", {
					"h-dvh overflow-hidden": isCvEditor,
				})}
				style={
					{
						"--sidebar-width": isCvEditor ? "50vw" : "24rem",
						"--sidebar-width-mobile": "20rem",
					} as CSSProperties
				}
			>
				<Sidebar collapsible="offcanvas" data-testid="app-sidebar">
					<SidebarContent>
						<div
							ref={setHost}
							data-testid="app-sidebar-portal"
							className="flex min-h-0 flex-1 flex-col gap-2 p-2"
						/>
					</SidebarContent>
				</Sidebar>
				<SidebarInset>
					<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
						{isCvEditor && (
							<Tooltip>
								<TooltipTrigger
									render={<SidebarTrigger aria-label={toggleSidebarLabel} />}
								/>
								<TooltipContent>{toggleSidebarLabel}</TooltipContent>
							</Tooltip>
						)}
						<h1 className="min-w-0 flex-1 truncate font-bold text-lg tracking-tight">
							{title}
						</h1>
						<ModeToggle />
						<UiLocaleSwitch />
					</header>
					<div
						className={cn("min-h-0 flex-1", {
							"flex flex-col overflow-hidden": isCvEditor,
							"overflow-y-auto": !isCvEditor,
						})}
					>
						{children}
					</div>
				</SidebarInset>
			</SidebarProvider>
		</TooltipProvider>
	);
}

// A loader's notFound() keeps its route in `matches`; the router flags the root match instead.
function useIsNotFound(): boolean {
	return useRouterState({
		select: (state) => state.matches.some((match) => match._notFound),
	});
}

function useIsCvEditorRoute(): boolean {
	return useRouterState({
		select: (state) =>
			state.matches.some((match) => match.routeId === "/cvs_/$cvId"),
	});
}

function useRoutePageTitle(isNotFound: boolean): string {
	const { t } = useAppTranslation();
	const leaf = useRouterState({
		select: (state) => state.matches.at(-1),
	});

	const loaderData = leaf?.loaderData as { pageTitle?: string } | undefined;

	return resolveRoutePageTitle(
		leaf && {
			routeId: leaf.routeId,
			status: leaf.status,
			pageTitle: loaderData?.pageTitle,
			isNotFound,
		},
		(key) => t(key),
	);
}
