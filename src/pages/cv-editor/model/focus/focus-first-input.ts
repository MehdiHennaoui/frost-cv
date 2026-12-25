export function focusFirstInput(containerId: string) {
	const container = document.getElementById(containerId);
	if (!container) {
		return;
	}
	const field = container.querySelector<HTMLElement>(
		'input, textarea, select, [contenteditable="true"]',
	);
	if (!field) {
		return;
	}
	field.focus({ preventScroll: true });
	container.scrollIntoView({ block: "center", behavior: "smooth" });
}
