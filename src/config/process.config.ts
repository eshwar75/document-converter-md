import type { ExecFileOptionsWithStringEncoding } from 'node:child_process';
import { MAX_BUFFER } from './buffer.config';

export const TEXT_ENCODINGS = {
	UTF8: 'utf8',
	UTF16LE: 'utf16le',
	ASCII: 'ascii',
	LATIN1: 'latin1',
	BASE64: 'base64',
	BASE64URL: 'base64url',
	HEX: 'hex',
} as const;

export type TextEncoding = (typeof TEXT_ENCODINGS)[keyof typeof TEXT_ENCODINGS];

export const PROCESS_CONFIG: ExecFileOptionsWithStringEncoding = {
	encoding: TEXT_ENCODINGS.UTF8,
	maxBuffer: MAX_BUFFER,
};
