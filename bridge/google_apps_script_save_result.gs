/**
 * PepsLive Bang Fai Timer Dock webhook.
 *
 * Use this as a Google Apps Script web app when Mobile Remote needs a
 * webhook fallback in addition to PeerJS direct mode.
 */

var PEPSLIVE_BANGFAI_WEBHOOK_VERSION = '2026-06-11.1';

function doPost(e) {
  try {
    var request = requestFromPost_(e);
    return json_(dispatch_(request.action, request.payload, request.token));
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function doGet(e) {
  var callback = e && e.parameter ? e.parameter.callback : '';
  try {
    var request = requestFromGet_(e);
    return jsonp_(dispatch_(request.action, request.payload, request.token), callback);
  } catch (err) {
    return jsonp_({ ok: false, error: String(err && err.message || err) }, callback);
  }
}

function dispatch_(action, payload, token) {
  payload = authorizedPayload_(payload || {}, token);
  action = String(action || '').trim();
  if (action === 'setup') return setup_();
  if (action === 'remoteOpen') return remoteOpen_(payload);
  if (action === 'remoteSend') return remoteSend_(payload);
  if (action === 'remotePoll') return remotePoll_(payload);
  if (action === 'remoteStateSet') return remoteStateSet_(payload);
  if (action === 'remoteStateGet') return remoteStateGet_(payload);
  if (action === 'remotePing') return remotePing_(payload);
  return { ok: true, version: PEPSLIVE_BANGFAI_WEBHOOK_VERSION, actions: [
    'setup',
    'remoteOpen',
    'remoteSend',
    'remotePoll',
    'remoteStateSet',
    'remoteStateGet',
    'remotePing'
  ] };
}

function requestFromPost_(e) {
  var body = {};
  if (e && e.postData && e.postData.contents) {
    try {
      body = JSON.parse(e.postData.contents);
    } catch (err) {
      body = {};
    }
  }
  var action = body.action || (e && e.parameter && e.parameter.action) || '';
  var payload = body.payload || {};
  if (typeof payload === 'string') payload = parseJson_(payload, {});
  return { action: action, payload: payload, token: body.token || (e && e.parameter && e.parameter.token) || '' };
}

function requestFromGet_(e) {
  var params = e && e.parameter ? e.parameter : {};
  return {
    action: params.action || '',
    payload: parseJson_(params.payload || '{}', {}),
    token: params.token || ''
  };
}

function parseJson_(raw, fallback) {
  try {
    return JSON.parse(String(raw || '{}'));
  } catch (err) {
    return fallback;
  }
}

function authorizedPayload_(payload, token) {
  var expected = String(PropertiesService.getScriptProperties().getProperty('WEBHOOK_TOKEN') || '').trim();
  if (expected && String(token || payload.token || '').trim() !== expected) {
    throw new Error('unauthorized');
  }
  return payload;
}

function targetSpreadsheet_() {
  var spreadsheetId = String(PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID') || '').trim();
  if (spreadsheetId) return SpreadsheetApp.openById(spreadsheetId);
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) throw new Error('missing_spreadsheet');
  return active;
}

function setup_() {
  remoteSheet_();
  remoteStateSheet_();
  remoteDevicesSheet_();
  return { ok: true, version: PEPSLIVE_BANGFAI_WEBHOOK_VERSION };
}

function ensureHeaders_(sheet, headers) {
  var width = Math.max(sheet.getLastColumn(), headers.length);
  var first = sheet.getRange(1, 1, 1, width).getValues()[0].map(function(value) {
    return String(value || '').trim();
  });
  if (first.join('').trim() === '' || first[0] !== headers[0]) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else {
    headers.forEach(function(header, index) {
      if (first[index] !== header) sheet.getRange(1, index + 1).setValue(header);
    });
  }
  return sheet;
}

function remoteSheet_() {
  var sheet = targetSpreadsheet_().getSheetByName('PepsLiveRemote');
  if (!sheet) sheet = targetSpreadsheet_().insertSheet('PepsLiveRemote');
  return ensureHeaders_(sheet, ['Seq', 'Room', 'CommandID', 'CommandJson', 'Sender', 'CreatedAt']);
}

function remoteStateSheet_() {
  var sheet = targetSpreadsheet_().getSheetByName('PepsLiveRemoteState');
  if (!sheet) sheet = targetSpreadsheet_().insertSheet('PepsLiveRemoteState');
  return ensureHeaders_(sheet, ['Room', 'RoomName', 'StateJson', 'UpdatedAt']);
}

function remoteDevicesSheet_() {
  var sheet = targetSpreadsheet_().getSheetByName('PepsLiveRemoteDevices');
  if (!sheet) sheet = targetSpreadsheet_().insertSheet('PepsLiveRemoteDevices');
  return ensureHeaders_(sheet, ['Room', 'Sender', 'Label', 'Status', 'LastSeen', 'UserAgent']);
}

function remoteDeviceSummary_(room) {
  var sheet = remoteDevicesSheet_();
  var lastRow = sheet.getLastRow();
  var nowMs = new Date().getTime();
  var ttlMs = 20 * 1000;
  var devices = [];
  if (lastRow >= 2) {
    var data = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
    data.forEach(function(row) {
      if (String(row[0] || '').trim() !== room) return;
      var lastSeen = row[4] instanceof Date ? row[4] : new Date(row[4]);
      var lastMs = lastSeen.getTime();
      var online = String(row[3] || 'on') !== 'off' && !isNaN(lastMs) && (nowMs - lastMs) <= ttlMs;
      if (!online) return;
      devices.push({
        sender: String(row[1] || ''),
        label: String(row[2] || 'Bang Fai Remote'),
        lastSeen: isNaN(lastMs) ? '' : lastSeen.toISOString()
      });
    });
  }
  return { deviceCount: devices.length, devices: devices };
}

function remotePing_(payload) {
  payload = payload || {};
  var room = String(payload.room || '').trim();
  var sender = String(payload.sender || '').trim();
  if (!room) return { ok: false, error: 'missing_room' };
  if (!sender) sender = 'mobile_' + new Date().getTime();
  var sheet = remoteDevicesSheet_();
  var lastRow = sheet.getLastRow();
  var data = lastRow >= 2 ? sheet.getRange(2, 1, lastRow - 1, 6).getValues() : [];
  var rowIndex = -1;
  for (var i = 0; i < data.length; i++) {
    if (String(data[i][0] || '').trim() === room && String(data[i][1] || '').trim() === sender) {
      rowIndex = i + 2;
      break;
    }
  }
  var row = [
    room,
    sender,
    String(payload.label || 'Bang Fai Remote'),
    String(payload.status || 'on'),
    new Date(),
    String(payload.userAgent || '')
  ];
  if (rowIndex > 0) sheet.getRange(rowIndex, 1, 1, row.length).setValues([row]);
  else sheet.appendRow(row);
  SpreadsheetApp.flush();
  var summary = remoteDeviceSummary_(room);
  return { ok: true, room: room, sender: sender, deviceCount: summary.deviceCount, devices: summary.devices };
}

function remoteStateSet_(payload) {
  payload = payload || {};
  var room = String(payload.room || '').trim();
  var state = payload.state || null;
  if (!room) return { ok: false, error: 'missing_room' };
  if (!state || typeof state !== 'object') return { ok: false, error: 'missing_state' };
  var sheet = remoteStateSheet_();
  var lastRow = sheet.getLastRow();
  var data = lastRow >= 2 ? sheet.getRange(2, 1, lastRow - 1, 1).getValues() : [];
  var rowIndex = -1;
  for (var i = 0; i < data.length; i++) {
    if (String(data[i][0] || '').trim() === room) {
      rowIndex = i + 2;
      break;
    }
  }
  var row = [room, String(state.roomName || payload.roomName || ''), JSON.stringify(state), new Date()];
  if (rowIndex > 0) sheet.getRange(rowIndex, 1, 1, row.length).setValues([row]);
  else sheet.appendRow(row);
  SpreadsheetApp.flush();
  var summary = remoteDeviceSummary_(room);
  return { ok: true, room: room, stateUpdatedAt: new Date().toISOString(), deviceCount: summary.deviceCount, devices: summary.devices };
}

function remoteStateGet_(payload) {
  payload = payload || {};
  var room = String(payload.room || '').trim();
  if (!room) return { ok: false, error: 'missing_room' };
  if (payload.sender) remotePing_(payload);
  var sheet = remoteStateSheet_();
  var lastRow = sheet.getLastRow();
  var state = null;
  var updatedAt = '';
  if (lastRow >= 2) {
    var data = sheet.getRange(2, 1, lastRow - 1, 4).getValues();
    for (var i = 0; i < data.length; i++) {
      if (String(data[i][0] || '').trim() !== room) continue;
      state = parseJson_(data[i][2] || '{}', null);
      updatedAt = data[i][3] instanceof Date ? data[i][3].toISOString() : String(data[i][3] || '');
      break;
    }
  }
  var summary = remoteDeviceSummary_(room);
  return { ok: true, room: room, state: state, updatedAt: updatedAt, deviceCount: summary.deviceCount, devices: summary.devices };
}

function remoteLatestSeq_(sheet, room) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return 1;
  var data = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  var latest = 1;
  data.forEach(function(row) {
    if (String(row[1] || '').trim() === room) latest = Math.max(latest, Number(row[0] || 0));
  });
  return latest;
}

function remoteFindCommand_(sheet, room, id) {
  if (!id) return null;
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;
  var data = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
  for (var i = 0; i < data.length; i++) {
    var row = data[i];
    if (String(row[1] || '').trim() === room && String(row[2] || '').trim() === id) {
      return {
        seq: Number(row[0] || 0),
        createdAt: row[5] instanceof Date ? row[5].toISOString() : String(row[5] || '')
      };
    }
  }
  return null;
}

function remoteOpen_(payload) {
  payload = payload || {};
  var room = String(payload.room || '').trim();
  if (!room) return { ok: false, error: 'missing_room' };
  var sheet = remoteSheet_();
  var summary = remoteDeviceSummary_(room);
  return {
    ok: true,
    room: room,
    lastSeq: remoteLatestSeq_(sheet, room),
    version: PEPSLIVE_BANGFAI_WEBHOOK_VERSION,
    deviceCount: summary.deviceCount,
    devices: summary.devices
  };
}

function remoteSend_(payload) {
  payload = payload || {};
  var room = String(payload.room || '').trim();
  var command = payload.command || null;
  if (!room) return { ok: false, error: 'missing_room' };
  if (!command || typeof command !== 'object') return { ok: false, error: 'missing_command' };
  var sheet = remoteSheet_();
  var seq = Math.max(2, sheet.getLastRow() + 1);
  var id = String(command.id || ('remote_' + new Date().getTime() + '_' + Math.floor(Math.random() * 100000)));
  command.id = id;
  var existing = remoteFindCommand_(sheet, room, id);
  if (existing) return { ok: true, duplicate: true, room: room, seq: existing.seq, id: id, sentAt: existing.createdAt };
  sheet.appendRow([seq, room, id, JSON.stringify(command), String(payload.sender || ''), new Date()]);
  SpreadsheetApp.flush();
  return { ok: true, room: room, seq: seq, id: id, sentAt: new Date().toISOString() };
}

function remotePoll_(payload) {
  payload = payload || {};
  var room = String(payload.room || '').trim();
  var afterSeq = Number(payload.afterSeq || 0);
  if (!room) return { ok: false, error: 'missing_room' };
  var sheet = remoteSheet_();
  var summary = remoteDeviceSummary_(room);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return { ok: true, room: room, commands: [], lastSeq: 1, deviceCount: summary.deviceCount, devices: summary.devices };
  }
  var data = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
  var commands = [];
  var lastSeq = Math.max(1, afterSeq);
  data.forEach(function(row) {
    var seq = Number(row[0] || 0);
    if (String(row[1] || '').trim() !== room || seq <= afterSeq) return;
    commands.push({
      seq: seq,
      id: String(row[2] || ''),
      command: parseJson_(row[3] || '{}', { action: 'invalid' }),
      sender: String(row[4] || ''),
      createdAt: row[5] instanceof Date ? row[5].toISOString() : String(row[5] || '')
    });
    lastSeq = Math.max(lastSeq, seq);
  });
  commands.sort(function(a, b) { return a.seq - b.seq; });
  if (commands.length > 30) commands = commands.slice(commands.length - 30);
  return {
    ok: true,
    room: room,
    commands: commands,
    lastSeq: lastSeq,
    polledAt: new Date().toISOString(),
    deviceCount: summary.deviceCount,
    devices: summary.devices
  };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function jsonp_(obj, callback) {
  var safeCallback = String(callback || '').replace(/[^a-zA-Z0-9_.$]/g, '');
  if (!safeCallback) return json_(obj);
  return ContentService
    .createTextOutput(safeCallback + '(' + JSON.stringify(obj) + ');')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

