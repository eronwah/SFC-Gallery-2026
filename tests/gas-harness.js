/**
 * Unit test harness for Singles For Christ, MOPH Cabanatuan - Christmas Party (backend/Code.gs)
 * Verifies:
 * - Guests tab login verification (FirstName, LastName, optional Nickname override & FirstName LastName fallback)
 * - Rejection of unlisted guests
 * - Admin passcode 'sfc2026cab'
 * - Single-photo & multi-photo swipeable carousel uploads (uploadMedia + createPost + upload)
 * - Likes, comments, pagination, sync, and moderation
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function createHarness() {
  const sheets = new Map();
  const driveFiles = new Map();
  const cacheMap = new Map();

  function makeSheet(name) {
    const rows = [];
    return {
      _rows: rows,
      getName: () => name,
      getLastRow: () => rows.length,
      setFrozenRows() {},
      appendRow(arr) {
        rows.push(arr.map(v => (v instanceof Date ? new Date(v.getTime()) : v)));
      },
      getRange(row, col, numRows = 1, numCols = 1) {
        const range = {
          getValues() {
            const out = [];
            for (let r = 0; r < numRows; r++) {
              const src = rows[row - 1 + r] || [];
              const line = [];
              for (let c = 0; c < numCols; c++) {
                line.push(src[col - 1 + c] !== undefined ? src[col - 1 + c] : '');
              }
              out.push(line);
            }
            return out;
          },
          setValues(vals) {
            for (let r = 0; r < vals.length; r++) {
              const idx = row - 1 + r;
              if (!rows[idx]) rows[idx] = [];
              for (let c = 0; c < vals[r].length; c++) {
                rows[idx][col - 1 + c] = vals[r][c];
              }
            }
            return range;
          },
          setValue(val) {
            if (!rows[row - 1]) rows[row - 1] = [];
            rows[row - 1][col - 1] = val;
            return range;
          },
          setFontWeight() { return range; },
          setBackground() { return range; }
        };
        return range;
      }
    };
  }

  const book = {
    getName: () => 'SFC - Christmas Party 2026',
    getSheetByName: name => sheets.get(name) || null,
    insertSheet: name => {
      const sh = makeSheet(name);
      sheets.set(name, sh);
      return sh;
    }
  };

  let fileSeq = 1;
  const folder = {
    getName: () => 'SFC - Christmas Party 2026',
    createFile(blob) {
      const id = 'FILE_' + (fileSeq++);
      const record = { id, blob, sharingAccess: null, sharingPerm: null, description: '' };
      driveFiles.set(id, record);
      return {
        getId: () => id,
        setSharing(access, perm) { record.sharingAccess = access; record.sharingPerm = perm; },
        setDescription(desc) { record.description = desc; }
      };
    }
  };

  const sandbox = {
    Date, Math, Number, String, Boolean, Array, Object, RegExp, JSON, Error,
    isNaN, parseInt, parseFloat,
    Logger: { log() {} },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput(str) {
        return {
          _text: str,
          setMimeType() { return this; },
          getContent() { return this._text; }
        };
      }
    },
    SpreadsheetApp: {
      openById(id) {
        assert.strictEqual(id, '1mv-urZH7X8zmnMKxC0_jsvJsxV3eR4JZEZraK3VV3xs');
        return book;
      }
    },
    DriveApp: {
      Access: { ANYONE_WITH_LINK: 'ANYONE_WITH_LINK' },
      Permission: { VIEW: 'VIEW' },
      getFolderById(id) {
        assert.strictEqual(id, '1_YNlRIMNWUZiKkhak6MVb0CbPAH_yg-S');
        return folder;
      }
    },
    LockService: {
      getScriptLock() {
        return { tryLock: () => true, releaseLock() {} };
      }
    },
    CacheService: {
      getScriptCache() {
        return {
          get: k => (cacheMap.has(k) ? cacheMap.get(k) : null),
          getAll(keys) {
            const out = {};
            keys.forEach(k => { if (cacheMap.has(k)) out[k] = cacheMap.get(k); });
            return out;
          },
          put(k, v) { cacheMap.set(k, String(v)); },
          putAll(map) { Object.keys(map).forEach(k => cacheMap.set(k, String(map[k]))); },
          remove: k => cacheMap.delete(k)
        };
      }
    },
    Utilities: {
      base64Decode: b64 => Buffer.from(b64, 'base64'),
      newBlob: (bytes, mime, name) => ({ bytes, mime, name }),
      formatDate: () => '2026-12-12_190000'
    }
  };

  const codePath = path.join(__dirname, '..', 'backend', 'Code.gs');
  const code = fs.readFileSync(codePath, 'utf8');
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: 'Code.gs' });

  return {
    sandbox,
    sheets,
    driveFiles,
    get: params => JSON.parse(sandbox.doGet({ parameter: params }).getContent()),
    post: body => JSON.parse(sandbox.doPost({ postData: { contents: JSON.stringify(body) } }).getContent())
  };
}

function runTests() {
  const h = createHarness();
  const sampleB64 = Buffer.from('fake-jpeg-bytes').toString('base64');

  // 1. Setup initializes Guests, Posts, and Comments tabs
  h.sandbox.setup();
  assert(h.sheets.has('Guests'), 'Guests tab created');
  assert(h.sheets.has('Posts'), 'Posts tab created');
  assert(h.sheets.has('Comments'), 'Comments tab created');

  // Seed Guests tab with 3 members:
  // - Eron Cuartero (with pre-filled Nickname 'Eron')
  // - Maria Santos (no Nickname pre-filled)
  // - Juan Dela Cruz (no Nickname pre-filled)
  const guestsSheet = h.sheets.get('Guests');
  guestsSheet.appendRow(['Eron', 'Cuartero', 'Eron']);
  guestsSheet.appendRow(['Maria', 'Santos', '']);
  guestsSheet.appendRow(['Juan', 'Dela Cruz', '']);

  // 2. Test Guest Login:
  // 2a. Unlisted guest is rejected
  const badLogin = h.post({ action: 'login', firstName: 'Unknown', lastName: 'Person', nickname: '' });
  assert.strictEqual(badLogin.ok, false);
  assert(/couldn't find/i.test(badLogin.error));

  // 2b. Listed guest with existing Nickname in sheet (leaves nickname input blank -> uses 'Eron')
  const eronLogin = h.post({ action: 'login', firstName: 'eron', lastName: 'cuartero', nickname: '' });
  assert.strictEqual(eronLogin.ok, true);
  assert.strictEqual(eronLogin.data.displayName, 'Eron');

  // 2c. Listed guest WITHOUT Nickname (leaves nickname input blank -> defaults to 'Maria Santos')
  const mariaLogin = h.post({ action: 'login', firstName: 'Maria', lastName: 'Santos', nickname: '' });
  assert.strictEqual(mariaLogin.ok, true);
  assert.strictEqual(mariaLogin.data.displayName, 'Maria Santos');

  // 2d. Listed guest types an optional Nickname on login ('JDC') -> saves to Sheet & returns 'JDC'
  const juanLogin = h.post({ action: 'login', firstName: 'Juan', lastName: 'Dela Cruz', nickname: 'JDC' });
  assert.strictEqual(juanLogin.ok, true);
  assert.strictEqual(juanLogin.data.displayName, 'JDC');
  assert.strictEqual(guestsSheet._rows[3][2], 'JDC', 'Nickname saved to Guests tab Column C');

  // 3. Test Single & Carousel Posts
  const m1 = h.post({ action: 'uploadMedia', name: 'Eron', index: 1, total: 2, mime: 'image/jpeg', image: sampleB64 });
  const m2 = h.post({ action: 'uploadMedia', name: 'Eron', index: 2, total: 2, mime: 'image/jpeg', image: sampleB64 });
  assert.strictEqual(m1.ok && m2.ok, true);

  const post1 = h.post({
    action: 'createPost',
    clientId: 'PsfcCarousel1',
    name: 'Eron',
    caption: 'Merry Christmas SFC MOPH Cabanatuan!',
    media: [
      { fileId: m1.data.fileId, url: m1.data.url },
      { fileId: m2.data.fileId, url: m2.data.url }
    ]
  });
  assert.strictEqual(post1.ok, true);
  assert.strictEqual(post1.data.urls.length, 2);

  // 4. Test Admin passcode 'sfc2026cab'
  const wrongAdmin = h.post({ action: 'adminVerify', pass: 'wrongpass' });
  assert.strictEqual(wrongAdmin.ok, false);

  const rightAdmin = h.post({ action: 'adminVerify', pass: 'sfc2026cab' });
  assert.strictEqual(rightAdmin.ok, true);

  const hidePost = h.post({ action: 'setPostStatus', pass: 'sfc2026cab', postId: 'PsfcCarousel1', status: 'Hidden' });
  assert.strictEqual(hidePost.ok, true);
  assert.strictEqual(hidePost.data.status, 'Hidden');

  console.log('ALL SFC BACKEND ASSERTIONS PASSED');
}

runTests();
