import { describe, expect, it } from 'vitest';
import { newLineRegex } from '../../../src/regex/new-line';

describe('regex/new-line', () => {
	it('tests positive on \n', () => {
		expect(newLineRegex.test('\n')).toBe(true);
	});

	it('tests positive on \r', () => {
		expect(newLineRegex.test('\r')).toBe(true);
	});

	it('tests positive on \r\n', () => {
		expect(newLineRegex.test('\r\n')).toBe(true);
	});

	it('tests negative with no line-ending', () => {
		expect(newLineRegex.test('n')).toBe(false);
		expect(newLineRegex.test('r')).toBe(false);
	});
});
