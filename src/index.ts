/**
 * Export the public library here.
 *
 * See docs/guides/public-exports.md for
 *  detailed conventions on naming, export patterns,
 *  and package.json configuration.
 */

export { AppConfig } from './app-config';
export { Configuration } from './configuration';
export { configure } from './configure';

// Types
export { type Key, type Value, type AppEnvironment } from './types';

// Exceptions
export { DuplicateKeyError } from './errors/duplicate-key';
export { UndeclaredKeyError } from './errors/undeclared-key';
export { UnparsableLineError } from './errors/unparsable-line';

// Options
export { defaultConfigurationOptions } from './options/defaults';
export { type ConfigurationOptions } from './options/options';
export {
	resolveFirstFilepath,
	resolveOptionsFilepaths,
} from './options/resolve-options-filepath';
