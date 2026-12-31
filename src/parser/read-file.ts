import { existsSync, PathLike, readFileSync } from 'fs';

import { newLineRegex } from '../regex/new-line';

/**
 * Read a file into an array of lines. Empty lines are preserved so that
 * 	multi-line quoted values keep their blank lines. If no file is found, an empty
 * 	array is returned.
 *
 * @param file Input filename
 * @returns Returns an array of strings, where each line is an
 * 	element
 */
export function readFileLines(file: PathLike): string[] {
	if (existsSync(file)) {
		const lines = readFileSync(file)
			.toString()
			.split(new RegExp(newLineRegex, 'g'));

		// Drop the empty element produced by a trailing new-line
		if (lines.length && !lines[lines.length - 1].length) {
			lines.pop();
		}

		return lines;
	}
	else {
		return [];
	}
}
