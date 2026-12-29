import { describe, expect, it } from 'vitest';
import { lineRegex } from '../../../src/regex/line';

describe('regex/line', () => {
	it('tests positive on env line', () => {
		expect(lineRegex.test('APP_TITLE=Hello')).toBe(true);
	});

	it('tests positive on quoted env line', () => {
		expect(lineRegex.test('APP_TITLE="Hello World"')).toBe(true);
	});

	it('tests positive on commented', () => {
		const str = 'APP_TITLE="Hello World" # Comment!';
		expect(lineRegex.test(str)).toBe(true);
	});

	it('can parse key/value', () => {
		const key = 'APP_TITLE';
		const val = 'Hello';
		const line = `${key}=${val}`;
		const result = 'APP_TITLE=Hello'.match(lineRegex);

		expect(result?.slice(0, 3)).toEqual([line, key, val]);
	});
});
