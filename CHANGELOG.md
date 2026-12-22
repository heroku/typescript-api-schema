## [3.0.0](https://github.com/heroku/typescript-api-schema/compare/schema-v2.0.1...schema-v3.0.0) (2026-05-27)


### ⚠ BREAKING CHANGES

* Replaces the entire build, source, and distribution layout with the implementation imported from `heroku/heroku-types`. There is no backwards-compatible migration path.
* Removes `lib/index.d.ts` (single-file type bundle). Types now live under per-variant subpaths: import from `@heroku/types/3.sdk` and `@heroku/types/data` instead of `@heroku/types`.
* Adds a runtime route registry at `@heroku/types/3.sdk/routes` and `@heroku/types/data/routes`.
* Package is now ESM-only (`"type": "module"`).
* Drops Node 18 support; minimum is now Node 22.
* Removes the `updateTypes` script (`./scripts/update_platform_api_types`). Use `npm run generate` instead.


### Features

* Adopt the `@heroku/types` source pipeline as `@heroku/types` 3.0.0.

## [6.2.0](https://github.com/heroku/typescript-api-schema/compare/types-v6.1.0...types-v6.2.0) (2026-12-22)


### Features

* patch platform hyperschema with pipeline webhooks ([#153](https://github.com/heroku/typescript-api-schema/issues/153)) ([533c018](https://github.com/heroku/typescript-api-schema/commit/533c018542fde918fc378fe014b7e49b6eadc526))

## [6.1.0](https://github.com/heroku/typescript-api-schema/compare/types-v6.0.0...types-v6.1.0) (2026-12-01)


### Features

* patch platform hyperschema with key create/delete ([#151](https://github.com/heroku/typescript-api-schema/issues/151)) ([f86c2aa](https://github.com/heroku/typescript-api-schema/commit/f86c2aa562d79eb68b6b8a2cf3a5d063146fa237))

## [6.0.0](https://github.com/heroku/typescript-api-schema/compare/types-v5.4.1...types-v6.0.0) (2026-11-19)


### ⚠ BREAKING CHANGES

* regenerate dist/3.sdk types and routes ([#147](https://github.com/heroku/typescript-api-schema/issues/147))

### Features

* regenerate dist/3.sdk types and routes ([#147](https://github.com/heroku/typescript-api-schema/issues/147)) ([b0b8f4c](https://github.com/heroku/typescript-api-schema/commit/b0b8f4ce48ac0ed6bd87dc4ef41215d952a6d854))

## [5.4.1](https://github.com/heroku/typescript-api-schema/compare/types-v5.4.0...types-v5.4.1) (2026-11-11)


### Bug Fixes

* **data:** list every writable setting in PostgresDatabaseUpdateConfigOpts ([#144](https://github.com/heroku/typescript-api-schema/issues/144)) ([d605378](https://github.com/heroku/typescript-api-schema/commit/d605378f7efedb7f109a19472db174102ef97851))

## [5.4.0](https://github.com/heroku/typescript-api-schema/compare/types-v5.3.0...types-v5.4.0) (2026-10-14)


### Features

* regenerate 3.sdk dist (ship [#137](https://github.com/heroku/typescript-api-schema/issues/137) de-collision) and switch to manual release ([#140](https://github.com/heroku/typescript-api-schema/issues/140)) ([bbd76f4](https://github.com/heroku/typescript-api-schema/commit/bbd76f47d25e8c1f6a9d26ca7c63236d71746f69))

## [5.3.0](https://github.com/heroku/typescript-api-schema/compare/types-v5.2.0...types-v5.3.0) (2026-10-13)


### Features

* de-collide stack/generation/payment routes and guard against future collisions ([#137](https://github.com/heroku/typescript-api-schema/issues/137)) ([246e7dc](https://github.com/heroku/typescript-api-schema/commit/246e7dc501ff011acc4d2b44e32c4f3e9d73f687))

## [5.2.0](https://github.com/heroku/typescript-api-schema/compare/types-v5.1.0...types-v5.2.0) (2026-09-24)


### Features

* add metrics formationMonitor routes and types (W-23388930) ([#131](https://github.com/heroku/typescript-api-schema/issues/131)) ([c360699](https://github.com/heroku/typescript-api-schema/commit/c3606992a9b0f9e3b340fbe39d893e2bbfd0d42f))

## [5.1.0](https://github.com/heroku/typescript-api-schema/compare/types-v5.0.0...types-v5.1.0) (2026-09-21)


### Features

* de-collide usage GET routes into forApp/forTeamApp/infoGet ([#129](https://github.com/heroku/typescript-api-schema/issues/129)) ([479890e](https://github.com/heroku/typescript-api-schema/commit/479890e1184971e1c36fb373f7d6d2e5a62dac88))

## [5.0.0](https://github.com/heroku/typescript-api-schema/compare/types-v4.8.0...types-v5.0.0) (2026-09-16)


### ⚠ BREAKING CHANGES

* migrate data variant to live OpenAPI spec generation ([#123](https://github.com/heroku/typescript-api-schema/issues/123))

### Features

* migrate data variant to live OpenAPI spec generation ([#123](https://github.com/heroku/typescript-api-schema/issues/123)) ([a7bbced](https://github.com/heroku/typescript-api-schema/commit/a7bbcedb7e4b4685eb58910d4fb001f04c984fc0))

## [4.8.0](https://github.com/heroku/typescript-api-schema/compare/types-v4.7.0...types-v4.8.0) (2026-09-01)


### Features

* add notifications route registry and types ([#116](https://github.com/heroku/typescript-api-schema/issues/116)) ([efbb8bb](https://github.com/heroku/typescript-api-schema/commit/efbb8bb28859fb8ae5bb1fc5a713dd104b5314d4))

## [4.7.0](https://github.com/heroku/typescript-api-schema/compare/types-v4.6.0...types-v4.7.0) (2026-08-31)


### Features

* add repositories API types for pipeline repository lookup ([#114](https://github.com/heroku/typescript-api-schema/issues/114)) ([f4ec959](https://github.com/heroku/typescript-api-schema/commit/f4ec95936cc297315cc674ab8472ca9786d0ff8a))

## [4.6.0](https://github.com/heroku/typescript-api-schema/compare/types-v4.5.0...types-v4.6.0) (2026-08-25)


### Features

* regenerate 3.sdk types (kpi_url, topology formations + upstream drift) ([#111](https://github.com/heroku/typescript-api-schema/issues/111)) ([5d2ab92](https://github.com/heroku/typescript-api-schema/commit/5d2ab921c500165f96de83b45630250623b9c763))

## [4.5.0](https://github.com/heroku/typescript-api-schema/compare/types-v4.4.0...types-v4.5.0) (2026-08-25)


### Features

* patch space Create kpi_url and topology formations ([#107](https://github.com/heroku/typescript-api-schema/issues/107)) ([745466c](https://github.com/heroku/typescript-api-schema/commit/745466c9f998aebafb2ed78efacd8a3899bec719))

## [4.4.0](https://github.com/heroku/typescript-api-schema/compare/types-v4.3.0...types-v4.4.0) (2026-08-20)


### Features

* add spaceDyno.list route to @heroku/types ([#105](https://github.com/heroku/typescript-api-schema/issues/105)) ([0450bf5](https://github.com/heroku/typescript-api-schema/commit/0450bf5619f36fd6b2cbda698ad6463f581679e4))

## [4.3.0](https://github.com/heroku/typescript-api-schema/compare/types-v4.2.0...types-v4.3.0) (2026-08-18)


### Features

* add Dashboard Backend favorite route types ([#102](https://github.com/heroku/typescript-api-schema/issues/102)) ([eef2115](https://github.com/heroku/typescript-api-schema/commit/eef21150befa9fea08f03550755360684030d952))


### Bug Fixes

* scope release validation to repository tests ([#104](https://github.com/heroku/typescript-api-schema/issues/104)) ([5bfaa02](https://github.com/heroku/typescript-api-schema/commit/5bfaa025bc7ad264f6b530c979a49fd0f511ed7b))

## [4.2.0](https://github.com/heroku/typescript-api-schema/compare/types-v4.1.0...types-v4.2.0) (2026-08-13)


### Features

* add repositories route registry and types ([#97](https://github.com/heroku/typescript-api-schema/issues/97)) ([d70ba98](https://github.com/heroku/typescript-api-schema/commit/d70ba98c3d6318bcce50601a64c7d8deb51c1efb))

## [4.1.0](https://github.com/heroku/typescript-api-schema/compare/types-v4.0.1...types-v4.1.0) (2026-08-04)


### Features

* add metrics support ([#99](https://github.com/heroku/typescript-api-schema/issues/99)) ([105969e](https://github.com/heroku/typescript-api-schema/commit/105969e9ab60e893a229cc43a412cb47afed1548))

## [4.0.1](https://github.com/heroku/typescript-api-schema/compare/types-v4.0.0...types-v4.0.1) (2026-07-21)


### Bug Fixes

* make refreshACM send its acm_refresh body so cert auto-refresh works over the SDK ([#95](https://github.com/heroku/typescript-api-schema/issues/95)) ([dca680d](https://github.com/heroku/typescript-api-schema/commit/dca680d15b2b64b6e8b3be94a2534d5ba1cdebc8))

## [4.0.0](https://github.com/heroku/typescript-api-schema/compare/types-v3.0.0...types-v4.0.0) (2026-06-19)


### ⚠ BREAKING CHANGES

* replace implementation with heroku-types (3.0.0) ([#77](https://github.com/heroku/typescript-api-schema/issues/77))

### Features

* replace implementation with heroku-types (3.0.0) ([#77](https://github.com/heroku/typescript-api-schema/issues/77)) ([93fa3d4](https://github.com/heroku/typescript-api-schema/commit/93fa3d416e69ffe40b6ea1adbfcd0c469cbf7e93))


### Bug Fixes

* address high security vulns reported by Dependabot ([#71](https://github.com/heroku/typescript-api-schema/issues/71)) ([bae0c15](https://github.com/heroku/typescript-api-schema/commit/bae0c1555e0f9c650ceb8996c52c4395d4bac6a8))
* **deps:** bump flatted from 3.3.4 to 3.4.2 ([#74](https://github.com/heroku/typescript-api-schema/issues/74)) ([caba198](https://github.com/heroku/typescript-api-schema/commit/caba1986abf3b6524c12b38f1e0d89db73620b9b))
* **deps:** bump lodash from 4.17.21 to 4.17.23 ([#66](https://github.com/heroku/typescript-api-schema/issues/66)) ([994317f](https://github.com/heroku/typescript-api-schema/commit/994317f11ecf194de97259954b3950d5ac2d1361))
* **deps:** bump lodash from 4.17.23 to 4.18.1 ([#76](https://github.com/heroku/typescript-api-schema/issues/76)) ([262dfd0](https://github.com/heroku/typescript-api-schema/commit/262dfd0cf23a3c8f7eb40ea2cbc7b3d0f42c65fa))
* **deps:** bump picomatch from 4.0.3 to 4.0.4 ([#75](https://github.com/heroku/typescript-api-schema/issues/75)) ([a84b856](https://github.com/heroku/typescript-api-schema/commit/a84b856f85cdccf892c5e80d5fac168a2a9989f4))
* update dependencies to fix high vulnerabilities ([9c17409](https://github.com/heroku/typescript-api-schema/commit/9c1740974792606d7768c64964bbe15d57d0e2db))
* update package version to resolve glob vuln ([#56](https://github.com/heroku/typescript-api-schema/issues/56)) ([df9cf99](https://github.com/heroku/typescript-api-schema/commit/df9cf99ad2fab0657a5426bb1a6392b0397b5f67))


### Dependencies

* bump actions/create-github-app-token from 2 to 3 ([#73](https://github.com/heroku/typescript-api-schema/issues/73)) ([667c155](https://github.com/heroku/typescript-api-schema/commit/667c155123f1aa1d3cbf83f4997a69b4692bbf6c))

## [1.0.23](https://github.com/heroku/typescript-api-schema/compare/v1.0.22...v1.0.23) (2018-11-02)


### Bug Fixes

* updated schema ([a0396d9](https://github.com/heroku/typescript-api-schema/commit/a0396d9))

## [2.0.1](https://github.com/heroku/typescript-api-schema/compare/schema-v2.0.0...schema-v2.0.1) (2026-01-29)


### Bug Fixes

* **deps:** bump lodash from 4.17.21 to 4.17.23 ([#66](https://github.com/heroku/typescript-api-schema/issues/66)) ([994317f](https://github.com/heroku/typescript-api-schema/commit/994317f11ecf194de97259954b3950d5ac2d1361))
* update dependencies to fix high vulnerabilities ([9c17409](https://github.com/heroku/typescript-api-schema/commit/9c1740974792606d7768c64964bbe15d57d0e2db))
* update package version to resolve glob vuln ([#56](https://github.com/heroku/typescript-api-schema/issues/56)) ([df9cf99](https://github.com/heroku/typescript-api-schema/commit/df9cf99ad2fab0657a5426bb1a6392b0397b5f67))


### Miscellaneous Chores

* Add @heroku/frontend-dev-tooling to CODEOWNERS ([#63](https://github.com/heroku/typescript-api-schema/issues/63)) ([d45fde0](https://github.com/heroku/typescript-api-schema/commit/d45fde0f8c28cdc9bb51adf974076d625c319738))
* **deps-dev:** bump eslint from 8.57.0 to 8.57.1 ([#46](https://github.com/heroku/typescript-api-schema/issues/46)) ([806e7a6](https://github.com/heroku/typescript-api-schema/commit/806e7a67fd33a2765bb06e7d7f315d17bb9b5212))
* **deps-dev:** bump eslint-config-oclif-typescript ([#49](https://github.com/heroku/typescript-api-schema/issues/49)) ([e01ddf3](https://github.com/heroku/typescript-api-schema/commit/e01ddf3ba43b0201d26f04c280502fbdb9fad968))
* **deps-dev:** bump the dev-deps group with 2 updates ([#62](https://github.com/heroku/typescript-api-schema/issues/62)) ([63ac8de](https://github.com/heroku/typescript-api-schema/commit/63ac8deaf8102ebb3645372a84b43f122d9344ad))
* **deps:** bump js-yaml from 4.1.0 to 4.1.1 ([3f1c629](https://github.com/heroku/typescript-api-schema/commit/3f1c629332766bacf11460f050a9c08c6b111edd))
* **deps:** bump js-yaml from 4.1.0 to 4.1.1 ([24540c0](https://github.com/heroku/typescript-api-schema/commit/24540c0565c89d035b40b02ef0543bc580d13cfe))
* onboard shared workflows ([#58](https://github.com/heroku/typescript-api-schema/issues/58)) ([90cad55](https://github.com/heroku/typescript-api-schema/commit/90cad557db320f3f264256f621dea25c5518f44d))
* onboard shared workflows ([#65](https://github.com/heroku/typescript-api-schema/issues/65)) ([f9b70d5](https://github.com/heroku/typescript-api-schema/commit/f9b70d53d4920e27e161b399d1d8c8cf20131e92))
* Remove redundant team from CODEOWNERS ([#64](https://github.com/heroku/typescript-api-schema/issues/64)) ([27a3b6e](https://github.com/heroku/typescript-api-schema/commit/27a3b6e1994640c91b1ca9d569554fa093fecb5c))

## [1.0.22](https://github.com/heroku/typescript-api-schema/compare/v1.0.21...v1.0.22) (2018-10-02)


### Bug Fixes

* updated schema ([4c3b87b](https://github.com/heroku/typescript-api-schema/commit/4c3b87b))

## [1.0.21](https://github.com/heroku/typescript-api-schema/compare/v1.0.20...v1.0.21) (2018-09-14)


### Bug Fixes

* updated deps ([c6b93ed](https://github.com/heroku/typescript-api-schema/commit/c6b93ed))
* updated schema ([5f496dc](https://github.com/heroku/typescript-api-schema/commit/5f496dc))

## [1.0.20](https://github.com/heroku/typescript-api-schema/compare/v1.0.19...v1.0.20) (2018-09-11)


### Bug Fixes

* updated schema ([7a5d0c5](https://github.com/heroku/typescript-api-schema/commit/7a5d0c5))

## [1.0.19](https://github.com/heroku/typescript-api-schema/compare/v1.0.18...v1.0.19) (2018-09-05)


### Bug Fixes

* updated schema ([6338c09](https://github.com/heroku/typescript-api-schema/commit/6338c09))

## [1.0.18](https://github.com/heroku/typescript-api-schema/compare/v1.0.17...v1.0.18) (2018-08-31)


### Bug Fixes

* updated schema ([81b1483](https://github.com/heroku/typescript-api-schema/commit/81b1483))

## [1.0.17](https://github.com/heroku/typescript-api-schema/compare/v1.0.16...v1.0.17) (2018-08-30)


### Bug Fixes

* updated schema ([3ebdc53](https://github.com/heroku/typescript-api-schema/commit/3ebdc53))

## [1.0.16](https://github.com/heroku/typescript-api-schema/compare/v1.0.15...v1.0.16) (2018-08-21)


### Bug Fixes

* buffer deprecation warning ([fddece6](https://github.com/heroku/typescript-api-schema/commit/fddece6))
* quiet git push ([95a3a19](https://github.com/heroku/typescript-api-schema/commit/95a3a19))
* set GH_TOKEN to app token ([b67a79c](https://github.com/heroku/typescript-api-schema/commit/b67a79c))
* set url ([f84aef3](https://github.com/heroku/typescript-api-schema/commit/f84aef3))
* testing release ([6bd35a6](https://github.com/heroku/typescript-api-schema/commit/6bd35a6))
* typescript 3.0 ([2e90fe0](https://github.com/heroku/typescript-api-schema/commit/2e90fe0))
* updated schema ([c099df5](https://github.com/heroku/typescript-api-schema/commit/c099df5))
* updated schema ([99b4a70](https://github.com/heroku/typescript-api-schema/commit/99b4a70))
* updated schema ([02951ec](https://github.com/heroku/typescript-api-schema/commit/02951ec))
* use GH_TOKEN ([f964a89](https://github.com/heroku/typescript-api-schema/commit/f964a89))

## [1.0.15](https://github.com/heroku/typescript-api-schema/compare/v1.0.14...v1.0.15) (2018-08-17)


### Bug Fixes

* base64 encode PEM ([6aab173](https://github.com/heroku/typescript-api-schema/commit/6aab173))

## [1.0.14](https://github.com/heroku/typescript-api-schema/compare/v1.0.13...v1.0.14) (2018-08-17)


### Bug Fixes

* add http-call ([9b1f614](https://github.com/heroku/typescript-api-schema/commit/9b1f614))
* add jsonwebtoken ([27417e9](https://github.com/heroku/typescript-api-schema/commit/27417e9))
* run yarn ([cd8115d](https://github.com/heroku/typescript-api-schema/commit/cd8115d))
* set context ([d2eec19](https://github.com/heroku/typescript-api-schema/commit/d2eec19))

## [1.0.13](https://github.com/heroku/typescript-api-schema/compare/v1.0.12...v1.0.13) (2018-08-14)


### Bug Fixes

* updated schema ([879cbe8](https://github.com/heroku/typescript-api-schema/commit/879cbe8))

## [1.0.12](https://github.com/heroku/typescript-api-schema/compare/v1.0.11...v1.0.12) (2018-08-09)


### Bug Fixes

* updated schema ([966a99c](https://github.com/heroku/typescript-api-schema/commit/966a99c))

## [1.0.11](https://github.com/heroku/typescript-api-schema/compare/v1.0.10...v1.0.11) (2018-08-07)


### Bug Fixes

* updated schema ([dd43825](https://github.com/heroku/typescript-api-schema/commit/dd43825))
* updated schema ([d3a618a](https://github.com/heroku/typescript-api-schema/commit/d3a618a))
* updated schema ([3d74d41](https://github.com/heroku/typescript-api-schema/commit/3d74d41))
* updated schema ([78d6844](https://github.com/heroku/typescript-api-schema/commit/78d6844))
* updated schema ([6acfd65](https://github.com/heroku/typescript-api-schema/commit/6acfd65))

## [1.0.10](https://github.com/heroku/typescript-api-schema/compare/v1.0.9...v1.0.10) (2018-07-12)


### Bug Fixes

* updated schema ([1fbbd8f](https://github.com/heroku/typescript-api-schema/commit/1fbbd8f))

## [1.0.9](https://github.com/heroku/typescript-api-schema/compare/v1.0.8...v1.0.9) (2018-07-10)


### Bug Fixes

* updated schema ([0e9e5b6](https://github.com/heroku/typescript-api-schema/commit/0e9e5b6))

## [1.0.8](https://github.com/heroku/typescript-api-schema/compare/v1.0.7...v1.0.8) (2018-07-06)


### Bug Fixes

* updated schema ([204a354](https://github.com/heroku/typescript-api-schema/commit/204a354))

## [1.0.7](https://github.com/heroku/typescript-api-schema/compare/v1.0.6...v1.0.7) (2018-07-04)


### Bug Fixes

* updated schema ([ea707e3](https://github.com/heroku/typescript-api-schema/commit/ea707e3))

## [1.0.6](https://github.com/heroku/typescript-api-schema/compare/v1.0.5...v1.0.6) (2018-06-19)


### Bug Fixes

* updated schema ([769bff3](https://github.com/heroku/typescript-api-schema/commit/769bff3))

<a name="1.0.5"></a>
## [1.0.5](https://github.com/heroku/typescript-api-schema/compare/v1.0.4...v1.0.5) (2018-06-01)


### Bug Fixes

* updated schema ([073d276](https://github.com/heroku/typescript-api-schema/commit/073d276))

<a name="1.0.4"></a>
## [1.0.4](https://github.com/heroku/typescript-api-schema/compare/v1.0.3...v1.0.4) (2018-05-31)


### Bug Fixes

* updated schema ([335fa31](https://github.com/heroku/typescript-api-schema/commit/335fa31))

<a name="1.0.3"></a>
## [1.0.3](https://github.com/heroku/typescript-api-schema/compare/v1.0.2...v1.0.3) (2018-05-25)


### Bug Fixes

* linting ([da1222b](https://github.com/heroku/typescript-api-schema/commit/da1222b))
* make style match linter ([c676b1b](https://github.com/heroku/typescript-api-schema/commit/c676b1b))
* updated schema ([51ff348](https://github.com/heroku/typescript-api-schema/commit/51ff348))

<a name="1.0.2"></a>
## [1.0.2](https://github.com/heroku/typescript-api-schema/compare/v1.0.1...v1.0.2) (2018-05-25)


### Bug Fixes

* run update ([12966b8](https://github.com/heroku/typescript-api-schema/commit/12966b8))
* sed ([9ba393b](https://github.com/heroku/typescript-api-schema/commit/9ba393b))
* updated schema ([eebba54](https://github.com/heroku/typescript-api-schema/commit/eebba54))

<a name="1.0.1"></a>
## [1.0.1](https://github.com/heroku/typescript-api-schema/compare/v1.0.0...v1.0.1) (2018-05-25)


### Bug Fixes

* run update ([4b7c7f4](https://github.com/heroku/typescript-api-schema/commit/4b7c7f4))

<a name="1.0.0"></a>
# [1.0.0](https://github.com/heroku/typescript-api-schema/compare/v0.0.1...v1.0.0) (2018-05-25)


### Features

* testing release ([715457f](https://github.com/heroku/typescript-api-schema/commit/715457f))


### BREAKING CHANGES

* version 1 release

<a name="0.0.1"></a>
## [0.0.1](https://github.com/heroku/typescript-api-schema/compare/v0.0.0...v0.0.1) (2018-05-25)


### Bug Fixes

* bust circle cache ([24f9dd5](https://github.com/heroku/typescript-api-schema/commit/24f9dd5))
* exit if nothing to commit ([3b79950](https://github.com/heroku/typescript-api-schema/commit/3b79950))
* init ([97389be](https://github.com/heroku/typescript-api-schema/commit/97389be))
* updated schema ([31c30ee](https://github.com/heroku/typescript-api-schema/commit/31c30ee))
