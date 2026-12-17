#!/usr/bin/env node
/**
 * Publish the tarballs packed by `rush publish --pack`.
 *
 *   node publish-packages.mjs <directory> [--dry-run]
 *
 * Needs RELEASE_TYPE (stable, prerelease or branch) and DIST_TAG, plus VERSION
 * unless it's a branch build.
 *
 * Safe to run again after a partial failure: a version already on npm is skipped
 * if it's the same tarball, and is an error if it isn't.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const REGISTRY = (process.env.NPM_CONFIG_REGISTRY ?? 'https://registry.npmjs.org').replace(/\/$/, '');
const DEV_VERSION = /^\d+\.\d+\.\d+-dev\.\d+$/;

const { RELEASE_TYPE, DIST_TAG, VERSION } = process.env;
const [directory, ...flags] = process.argv.slice(2);
const dryRun = flags.includes('--dry-run');

if (!directory || !RELEASE_TYPE || !DIST_TAG || (RELEASE_TYPE !== 'branch' && !VERSION)) {
  throw new Error('Usage: RELEASE_TYPE=... DIST_TAG=... VERSION=... publish-packages.mjs <directory> [--dry-run]');
}

const rushJson = readFileSync(new URL('../../rush.json', import.meta.url), 'utf8');
const expectedNames = [...rushJson.matchAll(/^\s*"packageName":\s*"([^"]+)"/gm)].map((match) => match[1]);

function readTarball(file) {
  const path = resolve(directory, file);
  const manifest = JSON.parse(execFileSync('tar', ['-xzOf', path, 'package/package.json'], { encoding: 'utf8' }));
  const integrity = `sha512-${createHash('sha512').update(readFileSync(path)).digest('base64')}`;
  return { path, integrity, name: manifest.name, version: manifest.version };
}

function checkPackages(packages) {
  const names = packages.map(({ name }) => name);
  const unknown = names.filter((name) => !expectedNames.includes(name));
  const missing = expectedNames.filter((name) => !names.includes(name));
  const versions = new Set(packages.map(({ version }) => version));
  const [version] = versions;

  if (new Set(names).size !== names.length) throw new Error('Two tarballs have the same package name');
  if (unknown.length) throw new Error(`Not in rush.json on master: ${unknown.join(', ')}`);
  // Branches can predate a package, but a stable or prerelease version must be complete.
  if (missing.length && RELEASE_TYPE !== 'branch') throw new Error(`No tarball for: ${missing.join(', ')}`);
  if (versions.size !== 1) throw new Error(`Expected one version, found: ${[...versions].join(', ')}`);
  if (RELEASE_TYPE === 'branch' ? !DEV_VERSION.test(version) : version !== VERSION) {
    throw new Error(`Unexpected version ${version} for a ${RELEASE_TYPE} release`);
  }
}

async function fetchPackage(name) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(`${REGISTRY}/${name.replace('/', '%2f')}`, {
        headers: { 'cache-control': 'no-cache' },
      });
      if (response.status === 404) return undefined;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      if (attempt === 4) throw new Error(`Looking up ${name} failed`, { cause: error });
      await sleep(attempt * 2_000);
    }
  }
}

/** Whether this exact tarball is on npm. Throws if the version exists with other contents. */
async function isPublished({ name, version, integrity }) {
  const published = (await fetchPackage(name))?.versions?.[version];
  if (!published) return false;
  if (published.dist.integrity !== integrity) {
    throw new Error(`${name}@${version} is already on npm with different contents`);
  }
  return true;
}

async function publish(pkg) {
  const args = ['publish', pkg.path, '--access', 'public', '--tag', DIST_TAG, '--ignore-scripts'];
  if (dryRun) args.push('--dry-run');
  // Provenance names the commit the workflow ran from. That's master, even when another branch was built.
  if (RELEASE_TYPE !== 'stable') args.push('--provenance=false');

  try {
    execFileSync('npm', args, { stdio: 'inherit' });
  } catch (error) {
    // npm can accept a package and still report an error, or take a while to list it.
    for (let attempt = 0; !dryRun && attempt < 6; attempt++) {
      if (await isPublished(pkg)) return;
      await sleep(10_000);
    }
    throw error;
  }
}

const packages = readdirSync(directory)
  .filter((file) => file.endsWith('.tgz'))
  .map(readTarball)
  .sort((a, b) => (a.name < b.name ? -1 : 1));
checkPackages(packages);

const pending = [];
for (const pkg of packages) {
  if (await isPublished(pkg)) console.log(`Skipping ${pkg.name}@${pkg.version}, already published`);
  else pending.push(pkg);
}

for (const pkg of pending) await publish(pkg);

const summary = `${dryRun ? 'Would publish' : 'Published'} ${pending.length} of ${packages.length} packages at ${
  packages[0].version
} with dist-tag ${DIST_TAG}`;
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
