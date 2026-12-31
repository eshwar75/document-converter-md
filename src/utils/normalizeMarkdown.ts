export function normalizePptxMarkdown(markdown: string): string {
	return markdown.replace(
		/<!--\s*Slide number:\s*(\d+)\s*-->\s*\n(#{1,6})\s+(.+)/g,
		(_, number, _heading, title) => `## Slide ${number}: ${title.trim()}`,
	);
}

export function splitPptxSlides(markdown: string): string[] {
	return markdown.split(/^## Slide (\d+): (.+)$/gm);
}

export function normalizeDocumentSections(markdown: string): string {
	return markdown.replace(
		/<!--\s*([\w\s-]+?):\s*(\d+)\s*-->\s*\r?\n(#{1,6})\s+(.+)/g,
		(_, sectionType, number, _heading, title) =>
			`## ${sectionType.trim()} ${number}: ${title.trim()}`,
	);
}

export function splitDocumentSections(markdown: string): string[] {
	return markdown.split(/^## ([\w\s-]+?) (\d+): (.+)$/gm);
}
