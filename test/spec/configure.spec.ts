import * as path from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	Configuration,
	configure,
	DuplicateKeyError,
	UndeclaredKeyError,
} from '../../src';

class Environment extends Configuration {
	readonly APP_TITLE = '';
	readonly APP_OTHER = '';
	readonly FIRST_ONLY = '';
	readonly SECOND_ONLY = '';
}

class ProcessEnvTestEnvironment extends Configuration {
	readonly PROC_ENV = 'test';

	readonly TEST_READ_PROCESS_ENV!: string;
	readonly TEST_DISABLE_READ_PROCESS_ENV!: string;
}

class ProcessEnvTest2Environment extends Configuration {
	readonly PROC_ENV2 = 'test';
}

class EnvironmentFileTest extends Configuration {
	readonly ENV_FILE_SHARED = 'default';
	readonly ENV_FILE_BASE_ONLY = 'default';
	readonly ENV_FILE_SPECIFIC_ONLY = 'default';
	readonly ENV_FILE_EXPANDED = 'default';
}

class BaseEnvironmentFileTest extends Configuration {
	readonly ENV_FILE_SHARED = 'default';
	readonly ENV_FILE_BASE_ONLY = 'default';
	readonly ENV_FILE_EXPANDED = 'default';
}

afterEach(() => {
	vi.unstubAllEnvs();
});

describe('configure', () => {
	it('loads env variables', () => {
		const env: Environment = configure(Environment);
		expect(env.APP_TITLE).toBe('Typescript App Config');
	});

	it('loads multi-line quoted variables', () => {
		const env = configure(Environment, {
			relativePath: 'test/envs/multiline.env',
			fromProcessEnv: false,
			overwriteProcessEnv: false,
		});

		expect(env.APP_TITLE).toBe('Hello\n\nWorld');
		expect(env.APP_OTHER).toBe('Other');
	});

	it('can check for undeclared variables', () => {
		const expectedErrorMessage = 'Key "NODE_ENV" not specified in config class';

		expect(() =>
			configure(Environment, {
				allowUndeclared: false,
			})
		).toThrow(new UndeclaredKeyError(expectedErrorMessage));
	});

	it('can accept an absolute path without a filename', () => {
		const env: Environment = configure(Environment, {
			absolutePath: path.join(process.cwd(), 'test', 'envs'),
			overwriteProcessEnv: false,
			fromProcessEnv: false,
		});

		expect(env.APP_TITLE).toBe('Default filename');
	});

	it('can accept an absolute path with a filename', () => {
		const env: Environment = configure(Environment, {
			absolutePath: path.join(process.cwd(), 'test/envs/absolute.env'),
			overwriteProcessEnv: false,
			fromProcessEnv: false,
		});

		expect(env.APP_TITLE).toBe('Absolute Path');
	});

	it('can accept a relative path without a filename', () => {
		const env: Environment = configure(Environment, {
			relativePath: 'test/envs/',
			overwriteProcessEnv: false,
			fromProcessEnv: false,
		});

		expect(env.APP_TITLE).toBe('Default filename');
	});

	it('can accept a relative path with a filename', () => {
		const env: Environment = configure(Environment, {
			relativePath: 'test/envs/relative.env',
			overwriteProcessEnv: false,
			fromProcessEnv: false,
		});

		expect(env.APP_TITLE).toBe('Relative Path');
	});

	it('can load multiple absolute paths, with later files overriding', () => {
		const env: Environment = configure(Environment, {
			absolutePath: [
				path.join(process.cwd(), 'test/envs/multi-first.env'),
				path.join(process.cwd(), 'test/envs/multi-second.env'),
			],
			overwriteProcessEnv: false,
			fromProcessEnv: false,
		});

		expect(env.APP_TITLE).toBe('Second Env');
		expect(env.FIRST_ONLY).toBe('from first');
		expect(env.SECOND_ONLY).toBe('from second');
		expect('NODE_ENV' in env).toBe(false);
	});

	it('can load multiple relative paths, with later files overriding', () => {
		const env: Environment = configure(Environment, {
			relativePath: ['test/envs/multi-first.env', 'test/envs/multi-second.env'],
			overwriteProcessEnv: false,
			fromProcessEnv: false,
		});

		expect(env.APP_TITLE).toBe('Second Env');
		expect(env.FIRST_ONLY).toBe('from first');
		expect(env.SECOND_ONLY).toBe('from second');
		expect('NODE_ENV' in env).toBe(false);
	});

	it('reads from process.env', () => {
		vi.stubEnv('TEST_READ_PROCESS_ENV', 'read');

		const env = configure(ProcessEnvTestEnvironment);
		expect(env.TEST_READ_PROCESS_ENV).toBe('read');
	});

	it("doesn't read from process.env when disabled", () => {
		vi.stubEnv('TEST_DISABLE_READ_PROCESS_ENV', 'read');

		const env = configure(ProcessEnvTestEnvironment, { fromProcessEnv: false });
		expect(env.TEST_DISABLE_READ_PROCESS_ENV).not.toBe('read');
	});

	it('rehydrates process.env', () => {
		vi.stubEnv('PROC_ENV', undefined);
		configure(ProcessEnvTestEnvironment);
		expect(process.env['PROC_ENV']).toBe('test');
	});

	it("doesn't rehydrate process.env when disabled", () => {
		vi.stubEnv('PROC_ENV2', undefined);
		expect(process.env['PROC_ENV2']).toBe(undefined);

		configure(ProcessEnvTest2Environment, { overwriteProcessEnv: false });
		expect(process.env['PROC_ENV2']).toBe(undefined);
	});
});

describe('environment-specific files', () => {
	const relativePath = 'test/envs/environment.env';
	const fileOptions = {
		relativePath,
		fromProcessEnv: false,
		overwriteProcessEnv: false,
	};

	it('merges the selected file before expanding variables', () => {
		const env = configure(EnvironmentFileTest, {
			...fileOptions,
			environment: 'development',
		});

		expect(env.ENV_FILE_SHARED).toBe('development');
		expect(env.ENV_FILE_BASE_ONLY).toBe('base only');
		expect(env.ENV_FILE_SPECIFIC_ONLY).toBe('development only');
		expect(env.ENV_FILE_EXPANDED).toBe('development base only');
	});

	it('loads the first path environment after all sequential files', () => {
		const env = configure(EnvironmentFileTest, {
			...fileOptions,
			relativePath: [relativePath, `${relativePath}.staging`],
			environment: 'development',
		});

		expect(env.ENV_FILE_SHARED).toBe('development');
		expect(env.ENV_FILE_BASE_ONLY).toBe('base only');
		expect(env.ENV_FILE_SPECIFIC_ONLY).toBe('development only');
		expect(env.ENV_FILE_EXPANDED).toBe('development base only');
	});

	it('loads the first absolute path environment after the sequence', () => {
		const env = configure(EnvironmentFileTest, {
			absolutePath: [
				path.join(process.cwd(), relativePath),
				path.join(process.cwd(), `${relativePath}.staging`),
			],
			environment: 'development',
			fromProcessEnv: false,
			overwriteProcessEnv: false,
		});

		expect(env.ENV_FILE_SHARED).toBe('development');
		expect(env.ENV_FILE_SPECIFIC_ONLY).toBe('development only');
	});

	it('loads the selected environment with an absolute path', () => {
		const env = configure(EnvironmentFileTest, {
			absolutePath: path.join(process.cwd(), relativePath),
			environment: 'staging',
			fromProcessEnv: false,
			overwriteProcessEnv: false,
		});

		expect(env.ENV_FILE_SHARED).toBe('staging');
		expect(env.ENV_FILE_SPECIFIC_ONLY).toBe('default');
	});

	it('uses only the base file when no environment is selected', () => {
		const env = configure(EnvironmentFileTest, fileOptions);

		expect(env.ENV_FILE_SHARED).toBe('base');
		expect(env.ENV_FILE_SPECIFIC_ONLY).toBe('default');
		expect(env.ENV_FILE_EXPANDED).toBe('base base only');
	});

	it('uses only the base file when the selected file is missing', () => {
		const env = configure(EnvironmentFileTest, {
			...fileOptions,
			environment: 'missing',
		});

		expect(env.ENV_FILE_SHARED).toBe('base');
		expect(env.ENV_FILE_SPECIFIC_ONLY).toBe('default');
		expect(env.ENV_FILE_EXPANDED).toBe('base base only');
	});

	it('validates keys introduced by the selected file', () => {
		expect(() =>
			configure(BaseEnvironmentFileTest, {
				...fileOptions,
				environment: 'development',
				allowUndeclared: false,
			})
		).toThrow(
			new UndeclaredKeyError(
				'Key "ENV_FILE_SPECIFIC_ONLY" not specified in config class'
			)
		);
	});

	it('applies duplicate-key parser options to the selected file', () => {
		expect(() =>
			configure(EnvironmentFileTest, {
				...fileOptions,
				environment: 'duplicates',
			})
		).toThrow(new DuplicateKeyError('Duplicate key "ENV_FILE_SHARED"'));

		const env = configure(EnvironmentFileTest, {
			...fileOptions,
			environment: 'duplicates',
			allowDuplicates: true,
		});

		expect(env.ENV_FILE_SHARED).toBe('second');
	});

	it('lets process.env override the selected file when enabled', () => {
		vi.stubEnv('ENV_FILE_SHARED', 'process');

		const env = configure(EnvironmentFileTest, {
			...fileOptions,
			relativePath: [relativePath, `${relativePath}.staging`],
			environment: 'development',
			fromProcessEnv: true,
		});

		expect(env.ENV_FILE_SHARED).toBe('process');
	});
});
