import { describe, expect, it } from 'vitest';
import { variableRegex } from '../../../src/regex/variable';

describe('regex/variable', () => {
	it('tests positive on variable', () => {
		expect(variableRegex.test('${APP_VAR}')).toBe(true);
	});

	it('tests negative on a dollar-sign', () => {
		expect(variableRegex.test('$APP_VAR')).toBe(false);
	});

	it('tests negative on curly braces', () => {
		expect(variableRegex.test('{APP_VAR}')).toBe(false);
	});

	it('tests negative on string', () => {
		expect(variableRegex.test('APP_VAR')).toBe(false);
	});
});
