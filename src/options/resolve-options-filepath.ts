import * as path from 'path';
import { ConfigurationOptions } from './options';

/**
 * Resolve a single filepath from an absolute or relative path string
 *
 * @param filePath The path to resolve
 * @param isAbsolute Whether the path is absolute or relative to cwd
 * @returns Returns the resolved filepath
 */
function resolveFilepath(
	filePath: string,
	isAbsolute: boolean
): string {
	let file: string = isAbsolute
		? filePath
		: path.join(process.cwd(), filePath);

	const filename = path.basename(file);

	if (!filename.includes('.')) {
		file = path.join(file, '.env');
	}
	else {
		file = path.join(file);
	}

	return file;
}

/**
 * Resolve all target filepaths in the order provided.
 *
 * @param options Configuration options
 * @returns Returns an array of target filepaths
 */
export function resolveOptionsFilepaths(
	options: ConfigurationOptions
): string[] {
	const isAbsolute = !!options.absolutePath || !options.relativePath;
	const selectedPath = options.absolutePath || options.relativePath;
	const paths = Array.isArray(selectedPath)
		? selectedPath
		: [selectedPath || process.cwd()];

	if (!paths.length) {
		const option = isAbsolute ? 'absolutePath' : 'relativePath';
		throw new Error(`${option} must contain at least one path`);
	}

	return paths.map(filePath => resolveFilepath(filePath, isAbsolute));
}

/**
 * Resolve the first target filepath from options
 *
 * @param options Configuration options
 * @returns Returns the first target filepath
 */
export function resolveFirstFilepath(
	options: ConfigurationOptions
): string {
	return resolveOptionsFilepaths(options)[0];
}
