export function chunkText(text: string, maxCharacters = 3000): string[] {
	const paragraphs = text
		.split(/\n\s*\n/)
		.map(item => item.trim())
		.filter(Boolean);

	const chunks: string[] = [];
	let currentChunk = '';

	for (const paragraph of paragraphs) {
		if (paragraph.length > maxCharacters) {
			if (currentChunk) {
				chunks.push(currentChunk);
				currentChunk = '';
			}

			// Split oversized paragraphs at sentence boundaries.
			const sentences = paragraph.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [
				paragraph,
			];

			for (const sentence of sentences) {
				const trimmed = sentence.trim();

				if (
					currentChunk &&
					currentChunk.length + trimmed.length + 1 > maxCharacters
				) {
					chunks.push(currentChunk);
					currentChunk = '';
				}

				currentChunk = currentChunk ? `${currentChunk} ${trimmed}` : trimmed;
			}

			continue;
		}

		const nextChunk = currentChunk
			? `${currentChunk}\n\n${paragraph}`
			: paragraph;

		if (nextChunk.length > maxCharacters && currentChunk) {
			chunks.push(currentChunk);
			currentChunk = paragraph;
		} else {
			currentChunk = nextChunk;
		}
	}

	if (currentChunk) {
		chunks.push(currentChunk);
	}

	return chunks;
}
