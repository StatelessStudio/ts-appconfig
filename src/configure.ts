import { Configuration } from './configuration';

import { UndeclaredKeyError } from './errors/undeclared-key';

import { ConfigurationOptions } from './options/options';
import { defaultConfigurationOptions } from './options/defaults';

import { RawKeyValues } from './types';

import { parseLines } from './parser/parse';
import { readFileLines } from './parser/read-file';
import { castValue } from './parser/cast-value';
import { variableExpansion } from './parser/variable-expansion';
import {
	resolveFirstFilepath,
	resolveOptionsFilepaths,
} from './options/resolve-options-filepath';
import { existsSync } from 'fs';

/**
 * Create and hydrate a Configuration instance
 *
 * @param configClass
 * @param options
 * @returns Returns the configuration instance
 */
export function configure<T extends Configuration>(
	configClass: { new (): T },
	options: Partial<ConfigurationOptions> = null
): T {
	// Apply options
	if (options) {
		options = Object.assign({}, defaultConfigurationOptions, options);
	}
	else {
		options = Object.assign({}, defaultConfigurationOptions);
	}

	// Read vars from all configured files, later files override earlier ones
	const files = resolveOptionsFilepaths(options);
	let envFileVars: RawKeyValues = {};

	for (const file of files) {
		const lines: string[] = readFileLines(file);
		const fileVars: RawKeyValues = parseLines(lines, options);
		envFileVars = Object.assign({}, envFileVars, fileVars);
	}

	if (options.environment) {
		const file = resolveFirstFilepath(options);
		const envSpecificFile = file.toString() + `.${options.environment}`;

		if (existsSync(envSpecificFile)) {
			const envSpecificLines: string[] = readFileLines(envSpecificFile);
			const envSpecificVars: RawKeyValues = parseLines(
				envSpecificLines,
				options
			);

			// Merge environment-specific variables into envFileVars
			Object.assign(envFileVars, envSpecificVars);
		}
	}

	// Create instance
	const configInstance: T = new configClass();

	// Check for undeclared variables
	if (options.allowUndeclared === false) {
		for (const key of Object.keys(envFileVars)) {
			if (!(key in configInstance)) {
				throw new UndeclaredKeyError(
					`Key "${key}" not specified in config class`
				);
			}
		}
	}

	// Hydrate from .env
	for (const key in envFileVars) {
		configInstance[key] = castValue(envFileVars[key]);
	}

	// Hydrate from process.env
	if (options.fromProcessEnv) {
		for (const key in process.env) {
			configInstance[key] = castValue(process.env[key]);
		}
	}

	// Variable expansion
	const expanded: T = variableExpansion(configInstance);

	// Hydrate back to process.env
	if (options.overwriteProcessEnv) {
		for (const key in expanded) {
			process.env[key] = `${expanded[key]}`;
		}
	}

	// Return
	return expanded;
}
