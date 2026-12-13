import { ParserOptions } from './parser-options';

export interface ConfigurationOptions extends ParserOptions {
	/**
	 * Absolute filename to load
	 */
	absolutePath?: string;

	/**
	 * Array of absolute filenames to load sequentially. Later files override
	 * 	earlier ones. Combined with absolutePath if also provided.
	 */
	absolutePaths?: string[];

	/**
	 * Relative filename to load (relative to cwd). Disabled if absolutePath
	 * 	is provided
	 */
	relativePath?: string;

	/**
	 * Array of relative filenames to load sequentially (relative to cwd).
	 * 	Later files override earlier ones. Combined with relativePath if also
	 * 	provided.
	 */
	relativePaths?: string[];

	/**
	 * Environment suffix to load (e.g. `development` loads
	 * 	`.env.development` with the default base path)
	 */
	environment?: string;

	/**
	 * This check throws an exception if there is a key in the .env file
	 *	which is not in the config. This setting should be used with caution,
	 *	as a config key which is declared but not defined will throw this error
	 *	as well.
	 *	e.g. `APP_TITLE: string;` opposed to `APP_TITLE: string = '';`
	 */
	allowUndeclared?: boolean;

	/**
	 * If true, fromProcessEnv will load .env variables from process.env, which
	 * 	will overwrite file-level .env variables.
	 */
	fromProcessEnv?: boolean;

	/**
	 * If true, overwriteProcessEnv will set/reset process.env variables
	 * 	after the default schema and .env file are loaded. This way, variables
	 * 	defined in your schema class or that are in the .env will also be
	 * 	available in process.env. This is useful for packages that read
	 * 	directly from process.env. Disable this option to read-only from
	 * 	process.env.
	 */
	overwriteProcessEnv?: boolean;
}
