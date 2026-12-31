import { describe, expect, it } from 'vitest';
import { readFileLines } from '../../../src/parser/read-file';

describe('parser/read-file', () => {
	it('can read a file', () => {
		const lines = readFileLines('.env');

		expect(Array.isArray(lines)).toBe(true);
		expect(lines.length).toBeGreaterThan(0);
		expect(lines[0].includes('APP_TITLE')).toBe(true);
	});

	it('returns an empty array if the file does not exist', () => {
		const lines = readFileLines('non-existing-file.env');

		expect(Array.isArray(lines)).toBe(true);
		expect(lines.length).toBe(0);
	});

	it('preserves empty lines within a file', () => {
		const lines = readFileLines('test/envs/multiline.env');

		expect(lines).toEqual([
			'APP_TITLE="Hello',
			'',
			'World"',
			'APP_OTHER=Other',
		]);
	});
});
