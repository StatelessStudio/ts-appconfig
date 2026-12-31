import { DuplicateKeyError } from '../errors/duplicate-key';
import { UnparsableLineError } from '../errors/unparsable-line';
import { ParserOptions } from '../options/parser-options';
import { RawKeyValues } from '../types';
import { lineRegex } from '../regex/line';
import { stripComment } from './strip-comment';

/**
 * Find the quote character which opens a value, if any
 *
 * @param value Raw value
 * @returns Returns the opening quote character, or null
 */
function getOpeningQuote(value: string): string | null {
	const first = value[0];

	return first === '"' || first === "'" ? first : null;
}

/**
 * Check whether a string contains an unescaped closing quote
 *
 * @param str String to scan
 * @param quote Quote character to look for
 * @param from Index to start scanning from
 * @returns Returns true if an unescaped quote was found
 */
function hasClosingQuote(str: string, quote: string, from = 0): boolean {
	let isEscaped = false;

	for (let i = from; i < str.length; i++) {
		const char = str[i];

		if (isEscaped) {
			isEscaped = false;
		}
		else if (char === '\\') {
			isEscaped = true;
		}
		else if (char === quote) {
			return true;
		}
	}

	return false;
}

/**
 * Parse lines into string/string key-values
 *
 * Quoted values which are not closed on their own line continue onto the
 * 	following lines until the closing quote is found. Blank lines within the
 * 	value are preserved.
 *
 * @param lines Array of env lines
 * @param options Parser options
 * @returns Returns raw key/value pairs
 */
export function parseLines(
	lines: string[],
	options: ParserOptions
): RawKeyValues {
	const vars: RawKeyValues = {};

	for (let i = 0; i < lines.length; i++) {
		let line = lines[i];

		// Trim the line
		line = line.trim();

		// Ignore empty lines and comments
		if (!line.length || line[0] === '#') {
			continue;
		}

		// Parse the line
		const parts = line.match(lineRegex);

		if (parts === null || !parts.length) {
			if (options.skipUnknownLines) {
				continue;
			}
			else {
				throw new UnparsableLineError(`Could not parse env line "${line}"`);
			}
		}

		// Read key
		const key = parts[1];

		if (!options.allowDuplicates && key in vars) {
			throw new DuplicateKeyError(`Duplicate key "${key}"`);
		}

		// Read val
		if (!(2 in parts) || !parts[2]) {
			// Value is undefined, ignore
			continue;
		}

		let val = parts[2];

		// A quoted value which is not closed on this line spans multiple lines
		const quote = getOpeningQuote(val);

		if (quote && !hasClosingQuote(val, quote, 1)) {
			let isClosed = false;

			// Collect the following lines until the closing quote is found
			while (++i < lines.length) {
				val += `\n${lines[i]}`;

				if (hasClosingQuote(lines[i], quote)) {
					isClosed = true;
					break;
				}
			}

			if (!isClosed) {
				if (options.skipUnknownLines) {
					continue;
				}
				else {
					throw new UnparsableLineError(
						`Unterminated quoted value for key "${key}"`
					);
				}
			}
		}

		val = stripComment(val);

		// Assign value
		vars[key] = val;
	}

	return vars;
}
