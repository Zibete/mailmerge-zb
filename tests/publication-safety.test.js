'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const IGNORED_DIRECTORIES = new Set(['.git', 'node_modules', 'coverage', 'dist', 'build', 'tmp', '.tmp']);
const TEXT_EXTENSIONS = new Set(['.md', '.js', '.html', '.json', '.yml', '.yaml', '.txt']);
const TEXT_BASENAMES = new Set(['LICENSE', '.gitignore', '.gitattributes']);

function listTextFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(function (entry) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return IGNORED_DIRECTORIES.has(entry.name) ? [] : listTextFiles(absolute);
    }
    return TEXT_EXTENSIONS.has(path.extname(entry.name)) || TEXT_BASENAMES.has(entry.name) ? [absolute] : [];
  });
}

function readRepositoryText() {
  return listTextFiles(ROOT).map(function (file) {
    return {
      path: path.relative(ROOT, file).replace(/\\/g, '/'),
      content: fs.readFileSync(file, 'utf8'),
    };
  });
}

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
