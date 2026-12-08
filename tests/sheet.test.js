'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadAppsScript, plain } = require('./helpers/load-apps-script');

// Encabezados V2 (D-31): Correo electrónico, dos variables, Archivos adjuntos y las
// cuatro columnas gestionadas.
const HEADER_ROW = [
  'Correo electrónico',
  'First Name',
  'Reference',
  'Archivos adjuntos',
  'Fecha',
  'Campaña',
  'Resultado',
  'Detalle',
];
const COLUMNS = { email: 0, attachments: 3, date: 4, result: 6, detail: 7 };
const MANAGED = ['Fecha', 'Resultado', 'Detalle'];

// Arma el objeto que devuelve `readSheet`: fila 1 = encabezados; las filas
// de datos pueden indicar si están ocultas por el usuario o por un filtro.
function sheetData(headerRow, rows) {
  const values = [headerRow];
  const hiddenByUser = [false];
  const hiddenByFilter = [false];
  for (const row of rows) {
    values.push(row.values);
    hiddenByUser.push(Boolean(row.hiddenByUser));
    hiddenByFilter.push(Boolean(row.hiddenByFilter));
  }
  return { id: 1, name: 'Recipients', values, hiddenByUser, hiddenByFilter };
}

// Fila de datos en el orden de `HEADER_ROW`, con `Resultado` dado.
function row(result, extra = {}) {
  const date = extra.date || '';
  return {
    values: ['alpha@example.test', 'Alpha', 'REF-1', '', date, '', result, ''],
    ...extra,
  };
}

function classify(ctx, headerRow, rows) {
  const mapped = ctx.mapHeaders_(headerRow);
  assert.equal(mapped.ok, true);
  return plain(ctx.classifyRows_(sheetData(headerRow, rows), mapped.columns));
}

test('AC-12 / D-31: mapHeaders_ acepta los encabezados V2 completos con los cinco índices', () => {
  const ctx = loadAppsScript();
  const result = plain(ctx.mapHeaders_(HEADER_ROW));
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.columns, COLUMNS);
  assert.equal(result.byName['Resultado'], 6);
  assert.equal(result.byName['First Name'], 1);
});

test('AC-12: mapHeaders_ rechaza un encabezado duplicado', () => {
  const ctx = loadAppsScript();
  const result = ctx.mapHeaders_(['Correo electrónico', 'First Name', 'First Name', ...MANAGED]);
  assert.equal(result.ok, false);
  assert.ok(result.errors.length > 0);
  assert.match(result.errors.join('\n'), /First Name/);
});

test('AC-12: mapHeaders_ rechaza un duplicado normalizado (First Name / first  name)', () => {
  const ctx = loadAppsScript();
  const result = ctx.mapHeaders_(['Correo electrónico', 'First Name', 'first  name', ...MANAGED]);
  assert.equal(result.ok, false);
  assert.ok(result.errors.length > 0);
});

test('AC-12: mapHeaders_ rechaza la falta de Correo electrónico', () => {
  const ctx = loadAppsScript();
  const result = ctx.mapHeaders_(['First Name', ...MANAGED]);
  assert.equal(result.ok, false);
  assert.match(result.errors.join('\n'), /Correo electrónico/);
});

test('AC-12 / D-31: mapHeaders_ rechaza la falta de cada columna gestionada y la nombra', () => {
  const ctx = loadAppsScript();
  for (const missing of MANAGED) {
    const headers = ['Correo electrónico', 'First Name', ...MANAGED.filter((name) => name !== missing)];
    const result = ctx.mapHeaders_(headers);
    assert.equal(result.ok, false, `debería rechazar la falta de ${missing}`);
    assert.ok(
      result.errors.some((error) => error.includes('"' + missing + '"')),
      `el error debería nombrar ${missing}: ${result.errors.join(' | ')}`
    );
  }
});

test('AC-12: mapHeaders_ rechaza resultado en minúsculas como ambiguo, sin informarlo como faltante', () => {
  const ctx = loadAppsScript();
  const result = ctx.mapHeaders_(['Correo electrónico', 'First Name', 'Fecha', 'Campaña', 'resultado', 'Detalle']);
  assert.equal(result.ok, false);
  assert.match(result.errors.join('\n'), /"resultado" es ambiguo/);
  assert.equal(result.errors.some((error) => error.includes('Falta')), false);
});

test('AC-12: mapHeaders_ rechaza un encabezado requerido con otro espaciado interno (Correo  electrónico)', () => {
  const ctx = loadAppsScript();
  const result = ctx.mapHeaders_(['Correo  electrónico', 'First Name', ...MANAGED]);
  assert.equal(result.ok, false);
  assert.match(result.errors.join('\n'), /ambiguo/);
});

test('Campaña es una columna libre y no un encabezado reservado', () => {
  const ctx = loadAppsScript();
  const result = ctx.mapHeaders_(['Correo electrónico', 'Fecha', 'Campaña', 'Resultado', 'Detalle']);
  assert.equal(result.ok, true);
});

test('AC-12: mapHeaders_ acepta encabezados con espacios alrededor y celdas vacías', () => {
  const ctx = loadAppsScript();
  const result = plain(
    ctx.mapHeaders_([
      '  Correo electrónico ',
      '',
      'First Name',
      ' Archivos adjuntos',
      'Fecha ',
      '',
      ' Campaña',
      'Resultado  ',
      'Detalle',
    ])
  );
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.columns, { email: 0, attachments: 3, date: 4, result: 7, detail: 8 });
  assert.deepEqual(result.byName, {
    'Correo electrónico': 0,
    'First Name': 2,
    'Archivos adjuntos': 3,
    Fecha: 4,
    'Campaña': 6,
    Resultado: 7,
    Detalle: 8,
  });
});

test('AC-12: mapHeaders_ sin Archivos adjuntos marca esa columna como ausente (-1)', () => {
  const ctx = loadAppsScript();
  const result = plain(ctx.mapHeaders_(['Correo electrónico', 'First Name', 'Resultado', 'Fecha', 'Campaña', 'Detalle']));
  assert.equal(result.ok, true);
  assert.deepEqual(result.columns, { email: 0, attachments: -1, date: 3, result: 2, detail: 5 });
});

test('Los encabezados de versiones anteriores no son alias ni generan bloqueos especiales', () => {
  const ctx = loadAppsScript();
  const result = plain(ctx.mapHeaders_([
    'Email Address', 'File Attachments', 'Mail Merge Status', 'Scheduled Date',
  ]));
  assert.equal(result.ok, false);
  assert.deepEqual(result.errors, [
    'Falta el encabezado requerido "Correo electrónico" en la fila 1.',
    'Falta el encabezado requerido "Fecha" en la fila 1.',
    'Falta el encabezado requerido "Resultado" en la fila 1.',
    'Falta el encabezado requerido "Detalle" en la fila 1.',
  ]);
  assert.equal(result.columns.attachments, -1);
  assert.equal(result.errors.some((error) => /Mail Merge Status|Scheduled Date|Email Address|File Attachments/.test(error)), false);
});

test('Los encabezados desconocidos no bloquean cuando el contrato vigente está completo', () => {
  const ctx = loadAppsScript();
  const result = plain(ctx.mapHeaders_([...HEADER_ROW, 'Mail Merge Status', 'Scheduled Date']));
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.columns, COLUMNS);
});

test('File Attachments no se interpreta como alias del encabezado opcional', () => {
  const ctx = loadAppsScript();
  const result = plain(ctx.mapHeaders_(['Correo electrónico', 'File Attachments', 'Fecha', 'Resultado', 'Detalle']));
  assert.equal(result.ok, true);
  assert.equal(result.columns.attachments, -1);
});

test('AC-10 / D-31: filas con Resultado no vacío quedan excluidas con su motivo; Resultado vacío es elegible aunque Fecha tenga valor', () => {
  const ctx = loadAppsScript();
  const result = classify(ctx, HEADER_ROW, [
    row('SKIP'),
    row('Email Sent'),
    row('ENVIANDO'),
    row('REVISAR'),
    row('2026-01-01'),
    row('', { date: '2026-12-01' }),
  ]);
  assert.deepEqual(result.excluded, [
    { rowNumber: 2, reason: 'resultado: SKIP' },
    { rowNumber: 3, reason: 'resultado: Email Sent' },
    { rowNumber: 4, reason: 'resultado: ENVIANDO' },
    { rowNumber: 5, reason: 'resultado: REVISAR' },
    { rowNumber: 6, reason: 'resultado: 2026-01-01' },
  ]);
  assert.deepEqual(result.eligible, [
    {
      rowNumber: 7,
      values: ['alpha@example.test', 'Alpha', 'REF-1', '', '2026-12-01', '', '', ''],
    },
  ]);
  assert.equal(result.blankRows, 0);
});

test('AC-11: filas ocultas por el usuario o por un filtro quedan excluidas aun con Resultado vacío', () => {
  const ctx = loadAppsScript();
  const result = classify(ctx, HEADER_ROW, [
    row('', { hiddenByUser: true }),
    row('', { hiddenByFilter: true }),
    row('SKIP', { hiddenByUser: true, hiddenByFilter: true }),
  ]);
  assert.deepEqual(result.excluded, [
    { rowNumber: 2, reason: 'oculta por el usuario' },
    { rowNumber: 3, reason: 'oculta por un filtro' },
    { rowNumber: 4, reason: 'oculta por el usuario' },
  ]);
  assert.deepEqual(result.eligible, []);
});

test('AC-11: una fila totalmente vacía no aparece en ninguna lista y suma a blankRows; la primera fila de datos es la 2', () => {
  const ctx = loadAppsScript();
  const result = classify(ctx, HEADER_ROW, [
    row(''),
    { values: ['', '', '', '', '', '', '', ''] },
    { values: ['', ' ', '', '', '', '', '', ''] },
    { values: ['beta@example.test', 'Beta', 'REF-2', '', '', '', '', ''] },
  ]);
  assert.equal(result.blankRows, 2);
  assert.deepEqual(result.excluded, []);
  assert.deepEqual(
    result.eligible.map((r) => r.rowNumber),
    [2, 5]
  );
});

test('AC-13: isValidEmail_ acepta una dirección simple', () => {
  const ctx = loadAppsScript();
  assert.equal(ctx.isValidEmail_('alpha@example.test'), true);
});

test('AC-13: isValidEmail_ rechaza direcciones inválidas o múltiples', () => {
  const ctx = loadAppsScript();
  const invalid = [
    '',
    'a b@example.test',
    'a@example.test, b@example.test',
    'a@example.test;b@x.test',
    '<a@example.test>',
    '"a"@example.test',
    'alpha@example.test\r\nBcc: x@example.test',
    'alpha@',
    'alpha@example',
    'alpha',
    'a'.repeat(250) + '@example.test',
    null,
    undefined,
  ];
  for (const value of invalid) {
    assert.equal(ctx.isValidEmail_(value), false, `debería rechazar ${JSON.stringify(value)}`);
  }
});

// Valores de una fila completa en el orden de `HEADER_ROW`.
const BASE_VALUES = ['alpha@example.test', 'Alpha', 'REF-1', '', '', '', '', ''];

function withValue(index, value) {
  const copy = BASE_VALUES.slice();
  copy[index] = value;
  return copy;
}

test('AC-50 / D-36: rowKey_ no cambia si cambian Fecha o Detalle', () => {
  const ctx = loadAppsScript();
  const base = ctx.rowKey_(BASE_VALUES, COLUMNS);
  assert.equal(typeof base, 'string');
  assert.equal(ctx.rowKey_(BASE_VALUES.slice(), COLUMNS), base);
  assert.equal(ctx.rowKey_(withValue(COLUMNS.date, '9/11/2026 10:00:00'), COLUMNS), base);
  assert.notEqual(ctx.rowKey_(withValue(5, 'Campaña de prueba'), COLUMNS), base);
  assert.equal(ctx.rowKey_(withValue(COLUMNS.detail, 'Envío iniciado'), COLUMNS), base);
});

test('AC-50 / D-36: rowKey_ cambia si cambia Resultado u otra columna', () => {
  const ctx = loadAppsScript();
  const base = ctx.rowKey_(BASE_VALUES, COLUMNS);
  assert.notEqual(ctx.rowKey_(withValue(COLUMNS.result, 'ENVIANDO'), COLUMNS), base);
  assert.notEqual(ctx.rowKey_(withValue(1, 'Alfa'), COLUMNS), base);
  assert.notEqual(ctx.rowKey_(withValue(COLUMNS.email, 'beta@example.test'), COLUMNS), base);
  assert.notEqual(ctx.rowKey_(withValue(COLUMNS.attachments, 'https://drive.google.com/x'), COLUMNS), base);
});

test('AC-50 / D-36: rowKey_ no muta el arreglo recibido', () => {
  const ctx = loadAppsScript();
  const values = ['alpha@example.test', 'Alpha', 'REF-1', '', 'fecha', 'campaña', '', 'detalle'];
  const before = values.slice();
  ctx.rowKey_(values, COLUMNS);
  assert.deepEqual(values, before);
});

test('AC-55 / D-48: metaKey_ cambia si cambian Fecha o Detalle', () => {
  const ctx = loadAppsScript();
  const base = ctx.metaKey_(BASE_VALUES, COLUMNS);
  assert.equal(base, JSON.stringify(['', '']));
  assert.notEqual(ctx.metaKey_(withValue(COLUMNS.date, '9/11/2026'), COLUMNS), base);
  assert.equal(ctx.metaKey_(withValue(5, 'abc12345'), COLUMNS), base);
  assert.notEqual(ctx.metaKey_(withValue(COLUMNS.detail, 'x'), COLUMNS), base);
  assert.equal(
    ctx.metaKey_(['a@example.test', 'A', 'R', '', 'f', 'c', '', 'd'], COLUMNS),
    JSON.stringify(['f', 'd'])
  );
});

test('AC-55 / D-48: metaKey_ no cambia si cambia cualquier otra columna, incluido Resultado', () => {
  const ctx = loadAppsScript();
  const base = ctx.metaKey_(BASE_VALUES, COLUMNS);
  assert.equal(ctx.metaKey_(withValue(COLUMNS.result, 'Email Sent'), COLUMNS), base);
  assert.equal(ctx.metaKey_(withValue(COLUMNS.email, 'beta@example.test'), COLUMNS), base);
  assert.equal(ctx.metaKey_(withValue(1, 'Alfa'), COLUMNS), base);
  assert.equal(ctx.metaKey_(withValue(COLUMNS.attachments, 'enlace'), COLUMNS), base);
});

test('AC-55 / D-48: metaKey_ usa una cadena vacía para una columna gestionada ausente o un valor ausente', () => {
  const ctx = loadAppsScript();
  const columns = { ...COLUMNS, date: -1 };
  const values = ['a@example.test', 'A', 'R', '', 'f', 'c', '', 'd'];
  assert.equal(ctx.metaKey_(values, columns), JSON.stringify(['', 'd']));
  assert.equal(ctx.metaKey_(['a@example.test', 'A', 'R', '', 'f'], COLUMNS), JSON.stringify(['f', '']));
  assert.equal(ctx.metaKey_(['a', null, null, null, null, undefined, '', null], COLUMNS), JSON.stringify(['', '']));
});


test('Solo los encabezados vigentes identifican destinatarios y adjuntos', () => {
  const ctx = loadAppsScript();
  const missing = ctx.mapHeaders_(['Email Address', 'Resultado', 'Fecha', 'Detalle']);
  assert.equal(missing.ok, false);
  assert.match(missing.errors.join(' '), /Correo electrónico/);
  const current = ctx.mapHeaders_(['Correo electrónico', 'Resultado', 'Fecha', 'Detalle', 'File Attachments']);
  assert.equal(current.ok, true);
  assert.equal(current.columns.attachments, -1);
  assert.equal(current.byName['File Attachments'], 4);
});
