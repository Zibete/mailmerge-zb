/**
 * Menú y funciones públicas del panel (D-25, D-44). El menú solo abre la
 * sidebar; todo lo demás lo llama la sidebar con `google.script.run`.
 *
 * Cada función pública es un envoltorio de una línea que conecta
 * `createServices_()` con su `…_`, que recibe `deps` y se prueba con falsos.
 * Reciben solo datos mínimos (token, número de fila, formulario de
 * configuración y consentimientos) y devuelven JSON plano (D-44).
 */

const MENU_TITLE_ = 'Mail Merge';
const MENU_OPEN_PANEL_ = 'Abrir Mail Merge';
const PANEL_TITLE_ = 'Mail Merge';

/**
 * Agrega el menú `Mail Merge` con un solo ítem. No lee datos ni envía nada.
 */
function onOpen() {
  SpreadsheetApp.getUi().createMenu(MENU_TITLE_).addItem(MENU_OPEN_PANEL_, 'menuOpenPanel').addToUi();
}

function menuOpenPanel() {
  SpreadsheetApp.getUi().showSidebar(HtmlService.createHtmlOutputFromFile('Sidebar').setTitle(PANEL_TITLE_));
}

// --- Funciones públicas (las llama la sidebar) -----------------------------

function getPanelState() {
  return getPanelState_(createServices_());
}

function validateCampaign(input) {
  return validateCampaign_(createServices_(), input);
}

function prepareTestSend(rowNumber, input) {
  return prepareTestSend_(createServices_(), rowNumber, input);
}

function executeTestSend(token, overwriteConsent) {
  return executeTestSend_(createServices_(), token, overwriteConsent);
}

function prepareSendPending(input) {
  return prepareSendPending_(createServices_(), input);
}

function executeSendPending(token, overwriteConsent, filterAcknowledged) {
  return executeSendPending_(createServices_(), token, overwriteConsent, filterAcknowledged);
}

function getSendProgress(token) {
  return getSendProgress_(createServices_(), token);
}

function cancelConfirmation(token) {
  return cancelConfirmation_(createServices_(), token);
}

// --- Implementación -------------------------------------------------------

// Remitentes autorizados: la cuenta que ejecuta y sus alias de Gmail (D-05).
function listSenders_(deps) {
  const userEmail = String(deps.session.userEmail() || '').trim();
  const senders = userEmail === '' ? [] : [userEmail];
  (deps.gmail.getAliases() || []).forEach(function (alias) {
    const value = String(alias || '').trim();
    if (value !== '' && senders.indexOf(value) === -1) {
      senders.push(value);
    }
  });
  return senders;
}

// Fecha de un borrador como texto (google.script.run no transporta `Date`):
// una `Date` válida pasa a ISO; cualquier otro valor, a texto.
function draftDateText_(value) {
  if (Object.prototype.toString.call(value) === '[object Date]') {
    return isNaN(value.getTime()) ? '' : value.toISOString();
  }
  return String(value || '');
}

/**
 * Estado inicial del panel: `{ sheets, drafts, senders, current }`. Las
 * pestañas excluyen la de registro heredado (D-32); `current` es la configuración
 * guardada o `null`. Solo lectura: no lee la
 * pestaña de la campaña.
 */
function getPanelState_(deps) {
  const sheets = deps.sheets
    .listSheets()
    .filter(function (sheet) {
      return sheet.name !== LEGACY_LOG_SHEET_NAME;
    })
    .map(function (sheet) {
      return { id: sheet.id, name: String(sheet.name) };
    });
  const drafts = deps.gmail.listDrafts().map(function (draft) {
    return { id: String(draft.id), subject: String(draft.subject || ''), date: draftDateText_(draft.date) };
  });
  const current = deps.props.getConfig();
  return {
    sheets: sheets,
    drafts: drafts,
    senders: listSenders_(deps),
    current: current
      ? {
          sheetId: current.sheetId === undefined ? null : current.sheetId,
          draftId: String(current.draftId || ''),
          from: String(current.from || ''),
          replyTo: String(current.replyTo || ''),
        }
      : null,
  };
}

// Normaliza una única vez el contrato del formulario, para validar y revisar.
function normalizeConfigInput_(input) {
  const source = input || {};
  const sheetIdText = source.sheetId === undefined || source.sheetId === null ? '' : String(source.sheetId).trim();
  const sheetId = /^\d+$/.test(sheetIdText) ? Number(sheetIdText) : null;
  return {
    sheetId: Number.isSafeInteger(sheetId) ? sheetId : null,
    draftId: String(source.draftId || ''),
    from: String(source.from || '').trim(),
    replyTo: String(source.replyTo || '').trim(),
  };
}

// Persiste solo preferencias comprobadas. No escribe hoja, Gmail ni caché.
function validateCampaign_(deps, input) {
  const config = normalizeConfigInput_(input);
  const report = buildPreflight_(deps, config);
  if (report.configValid) {
    deps.props.setConfig(config);
  }
  return buildValidationView_(report);
}

// Confirmación de la prueba de una fila (D-40). No escribe la hoja.
function prepareTestSend_(deps, rowNumber, input) {
  return prepareConfirmation_(deps, 'test', rowNumber, normalizeConfigInput_(input));
}

// Ejecuta la prueba confirmada; el consentimiento pasa sin convertir (D-47).
function executeTestSend_(deps, token, overwriteConsent) {
  return executeConfirmed_(deps, token, 'test', overwriteConsent);
}

// Confirmación del envío real de las filas pendientes. No escribe la hoja.
function prepareSendPending_(deps, input) {
  return prepareConfirmation_(deps, 'send', undefined, normalizeConfigInput_(input));
}

// Ejecuta el envío confirmado; el consentimiento pasa sin convertir (D-47).
function executeSendPending_(deps, token, overwriteConsent, filterAcknowledged) {
  return executeConfirmed_(deps, token, 'send', overwriteConsent, filterAcknowledged);
}

// Progreso publicado del envío (D-29). Solo lee la caché, sin lock.
function getSendProgress_(deps, token) {
  return readProgress_(deps, token);
}
