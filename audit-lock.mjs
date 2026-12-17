import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const semver = require('./node_modules/.pnpm/semver@7.7.4/node_modules/semver');

const lock = readFileSync('pnpm-lock.yaml', 'utf8');

// Isolate the top-level `packages:` block (pnpm v9 keys are name@version).
const start = lock.indexOf('\npackages:\n');
const end = lock.indexOf('\nsnapshots:\n');
if (start === -1 || end === -1) throw new Error('Could not locate packages block');
const block = lock.slice(start, end);

const pairs = [];
for (const line of block.split(/\r?\n/)) {
  const m = /^ {2}('?)(.+?)\1:$/.exec(line);
  if (!m) continue;
  const key = m[2];
  // Split name@version from the right; scoped names start with @.
  const at = key.lastIndexOf('@');
  if (at <= 0) continue;
  let name = key.slice(0, at);
  let version = key.slice(at + 1);
  // Drop any peer suffix just in case.
  const paren = version.indexOf('(');
  if (paren !== -1) version = version.slice(0, paren);
  if (!semver.valid(version)) continue;
  pairs.push({ name, version });
}

const map = new Map();
for (const { name, version } of pairs) {
  if (!map.has(name)) map.set(name, new Set());
  map.get(name).add(version);
}

const body = {};
for (const [name, versions] of map) body[name] = [...versions];

const res = await fetch('https://registry.npmjs.org/-/npm/v1/security/advisories/bulk', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body)
});
if (!res.ok) throw new Error(`Advisory API ${res.status}: ${await res.text()}`);
const advisories = await res.json();

const pkgJson = JSON.parse(readFileSync('package.json', 'utf8'));
const direct = new Set([...Object.keys(pkgJson.dependencies || {}), ...Object.keys(pkgJson.devDependencies || {})]);

const findings = []; // {name, version, severity, id, title, url, vulnerable, direct}
const advisoryIndex = new Map(); // id -> advisory meta

for (const [name, list] of Object.entries(advisories)) {
  for (const adv of list) {
    advisoryIndex.set(adv.id, adv);
    const versions = map.get(name) || new Set();
    for (const version of versions) {
      if (semver.satisfies(version, adv.vulnerable_versions, { includePrerelease: true })) {
        findings.push({ name, version, severity: adv.severity, id: adv.id, title: adv.title, url: adv.url, direct: direct.has(name) });
      }
    }
  }
}

const sevOrder = { critical: 0, high: 1, moderate: 2, low: 3, info: 4 };
findings.sort((a, b) => (sevOrder[a.severity] - sevOrder[b.severity]) || a.name.localeCompare(b.name));

const bySeverity = {};
for (const f of findings) bySeverity[f.severity] = (bySeverity[f.severity] || 0) + 1;

const uniqueAdvisories = new Set(findings.map((f) => f.id));
const byPackage = new Map();
for (const f of findings) {
  const k = `${f.name}@${f.version}`;
  if (!byPackage.has(k)) byPackage.set(k, { name: f.name, version: f.version, direct: f.direct, severities: new Set(), ids: new Set() });
  const e = byPackage.get(k);
  e.severities.add(f.severity);
  e.ids.add(f.id);
}

const report = {
  generatedAt: new Date().toISOString(),
  packageCount: map.size,
  versionCount: pairs.length,
  affectedInstances: findings.length,
  uniqueAdvisories: uniqueAdvisories.size,
  bySeverity,
  directAffected: [...new Set(findings.filter((f) => f.direct).map((f) => f.name))].sort(),
  packages: [...byPackage.values()]
    .map((e) => ({ name: e.name, version: e.version, direct: e.direct, severities: [...e.severities], advisoryIds: [...e.ids] }))
    .sort((a, b) => {
      const sa = Math.min(...a.severities.map((s) => sevOrder[s]));
      const sb = Math.min(...b.severities.map((s) => sevOrder[s]));
      return sa - sb || a.name.localeCompare(b.name);
    }),
  findings
};

writeFileSync('audit-report.json', JSON.stringify(report, null, 2));

console.log('packages:', report.packageCount, 'instances:', report.versionCount);
console.log('affected instances:', report.affectedInstances, 'unique advisories:', report.uniqueAdvisories);
console.log('by severity:', JSON.stringify(bySeverity));
console.log('direct deps affected:', report.directAffected.join(', ') || '(none)');
console.log('\nTop affected packages:');
for (const p of report.packages.slice(0, 40)) {
  console.log(`  ${p.name}@${p.version} [${p.severities.join('/')}]${p.direct ? ' (direct)' : ''} ids=${p.advisoryIds.join(',')}`);
}
