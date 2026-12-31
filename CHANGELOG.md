# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Additions

- [Issue #10] Add support for multi-line quoted variables

## [2.0.1]

### Fixes

- #35 fix: r.join is not a function

## [2.0.0]

### Breaking Changes

- Requires node v22+

## [1.3.0]

### Additions

- [#21] Environment-specific `.env` file override support
- [#19] Support for multiple `.env` files loaded sequentially

## [1.2.0]

### Additions

- [Issue #12] Add option to prevent reading from process.env
- [Issue #11] Add support for relative & absolute filepaths

## [1.1.1]

### Fixes

- [Issue #8] .env file variables which are not assigned a value should be skipped
- [Issue #7] Readme imports are relative instead of from npm package

## [1.1.0]

### Additions

- [Issue #5] Add readme section for options
- [Issue #2] Add option to disable overwriting process.env
- Typescript Template v2

### Fixes

- [Issue #4] TypeError: Cannot read properties of undefined (reading 'includes') when variable is not defined
- [Issue #3] refval.includes is not a function when referencing non-string variable

## [1.0.0] Initial Release
