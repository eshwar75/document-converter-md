export const SUPPORTED_IMAGE_EXTENSIONS = [
	'.png',
	'.jpg',
	'.jpeg',
	'.webp',
	'.bmp',
	'.tiff',
	'.tif',
] as const;

export type ImageExtension = (typeof SUPPORTED_IMAGE_EXTENSIONS)[number];

export const IMAGE_EXTENSION_SET: ReadonlySet<string> = new Set(
	SUPPORTED_IMAGE_EXTENSIONS,
);
