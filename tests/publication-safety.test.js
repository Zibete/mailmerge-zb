'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { isUtf8 } = require('node:buffer');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const IGNORED_DIRECTORIES = new Set([
  '.git',
  'node_modules',
  'coverage',
  'dist',
  'build',
  'tmp',
  '.tmp',
  'private-data',
  'local-data',
  'secrets',
]);
const IGNORED_FILES_WITHOUT_GIT = [
  /^\.clasp\.json$/i,
  /^\.clasprc\.json$/i,
  /^credentials\.json$/i,
  /^token\.json$/i,
  /^\.env(?:\..*)?$/i,
  /^\.npmrc$/i,
  /\.(?:pem|key|p12|pfx)$/i,
];

function listFilesystemFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(function (entry) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return IGNORED_DIRECTORIES.has(entry.name) ? [] : listFilesystemFiles(absolute);
    }
    if (entry.isSymbolicLink()) {
      return [absolute];
    }
    if (!entry.isFile() || IGNORED_FILES_WITHOUT_GIT.some((pattern) => pattern.test(entry.name))) {
      return [];
    }
    return [absolute];
  });
}

function listRepositoryFiles() {
  try {
    const output = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], {
      cwd: ROOT,
      maxBuffer: 10 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const paths = output.toString('utf8').split('\0').filter(Boolean);
    if (paths.length > 0) {
      return paths.map((file) => path.resolve(ROOT, file));
    }
  } catch {
    // A source archive may not contain .git; use a filesystem fallback below.
  }
  return listFilesystemFiles(ROOT);
}

function readRepositoryFiles() {
  return listRepositoryFiles().map(function (file) {
    const relativePath = path.relative(ROOT, file).replace(/\\/g, '/');
    const stat = fs.lstatSync(file);
    if (stat.isSymbolicLink()) {
      return { path: relativePath, kind: 'symlink', content: '' };
    }

    const buffer = fs.readFileSync(file);
    if (buffer.includes(0) || !isUtf8(buffer)) {
      return { path: relativePath, kind: 'binary', content: '' };
    }

    return {
      path: relativePath,
      kind: 'text',
      content: buffer.toString('utf8'),
    };
  });
}

function readRepositoryText() {
  return readRepositoryFiles().filter((file) => file.kind === 'text');
}

test('el repositorio no incorpora archivos binarios ni enlaces simbólicos sin revisión', function () {
  const unsupported = readRepositoryFiles()
    .filter((file) => file.kind !== 'text')
    .map((file) => file.path + ': archivo ' + file.kind);

  assert.deepEqual(unsupported, []);
});

test('el repositorio no versiona configuraciones locales ni archivos de credenciales', function () {
  const forbiddenNames = new Set([
    '.clasp.json',
    '.clasprc.json',
    '.npmrc',
    'credentials.json',
    'token.json',
  ]);
  const forbiddenExtensions = /\\.(?:pem|key|p12|pfx|jks|crt|cer)$/i;
  const forbiddenDirectories = /^(?:private-data|local-data|secrets)\\//;
  const violations = listRepositoryFiles()
    .map((file) => path.relative(ROOT, file).replace(/\\\\/g, '/'))
    .filter(function (file) {
      const name = path.posix.basename(file);
      return forbiddenNames.has(name)
        || name === '.env'
        || (name.startsWith('.env.') && name !== '.env.example')
        || forbiddenExtensions.test(name)
        || forbiddenDirectories.test(file);
    });

  assert.deepEqual(violations, []);
});

test('los ejemplos del repositorio usan exclusivamente dominios de correo .test', function () {
  const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
  const violations = [];

  readRepositoryText().forEach(function (file) {
    let match;
    while ((match = emailPattern.exec(file.content)) !== null) {
      const domain = match[0].slice(match[0].lastIndexOf('@') + 1).toLowerCase();
      if (!domain.endsWith('.test')) {
        violations.push(file.path + ': dominio no reservado (' + domain + ')');
      }
    }
  });

  assert.deepEqual(violations, []);
});

test('el repositorio no contiene patrones comunes de credenciales ni claves privadas', function () {
  const patterns = [
    { name: 'Google API key', regex: /AIza[0-9A-Za-z_-]{30,}/g },
    { name: 'GitHub token', regex: /gh[pousr]_[A-Za-z0-9]{20,}/g },
    { name: 'AWS access key', regex: /AKIA[0-9A-Z]{16}/g },
    { name: 'Slack token', regex: /xox[baprs]-[A-Za-z0-9-]{10,}/g },
    { name: 'Google OAuth token', regex: /ya29\.[A-Za-z0-9._-]{20,}/g },
    { name: 'private key', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  ];
  const violations = [];

  readRepositoryText().forEach(function (file) {
    patterns.forEach(function (pattern) {
      if (pattern.regex.test(file.content)) {
        violations.push(file.path + ': patrón detectado (' + pattern.name + ')');
      }
      pattern.regex.lastIndex = 0;
    });
  });

  assert.deepEqual(violations, []);
});

test('el repositorio no contiene IDs de Apps Script ni IDs reales en enlaces de Google', function () {
  const patterns = [
    { name: 'Apps Script deployment ID', regex: /AKfycb[A-Za-z0-9_-]{20,}/g },
    {
      name: 'Apps Script project ID',
      regex: /https:\/\/script\.google\.com\/(?:d\/|a\/macros\/[^/]+\/s\/)([A-Za-z0-9_-]{20,})/gi,
    },
    {
      name: 'Google Drive file ID',
      regex: /https:\/\/(?:drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)|docs\.google\.com\/(?:document|spreadsheets|presentation)\/d\/)([A-Za-z0-9_-]{20,})/gi,
    },
  ];
  const violations = [];

  readRepositoryText().forEach(function (file) {
    patterns.forEach(function (pattern) {
      if (pattern.regex.test(file.content)) {
        violations.push(file.path + ': identificador detectado (' + pattern.name + ')');
      }
      pattern.regex.lastIndex = 0;
    });
  });

  assert.deepEqual(violations, []);
});
