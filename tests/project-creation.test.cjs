const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { create } = require('../src/project/creation.js');

// Test only. The application does not require Node or expose file writes to the network.
function localDestination(root) {
  let target;
  return {
    prepare(name) {
      target = path.join(root, name);
      try {
        fs.mkdirSync(target);
      } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        if (!fs.lstatSync(target).isDirectory() || fs.readdirSync(target).length !== 0) {
          return { status: 'occupied', path: target };
        }
      }
      return { status: 'ready', path: target };
    },
    writeNew(relativePath, text) {
      const file = path.join(target, relativePath);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, text, { flag: 'wx' });
    }
  };
}

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nyanrad-creation-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

test('CREATEWITHFORM writes one normal NyanPUI form and selects it for the designer', (t) => {
  const root = fixture(t);
  const result = create({ name: '業務フォーム', configuration: 'with-form' }, localDestination(root));
  assert.equal(result.status, 'created');
  assert.equal(result.view, 'designer');
  const pui = path.join(result.path, 'NyanPUI');
  const api = JSON.parse(fs.readFileSync(path.join(pui, 'api.json')));
  assert.equal(api.Form1.html, './html/forms/Form1.html');
  assert.deepEqual(fs.readdirSync(path.join(pui, 'html/forms')), ['Form1.html']);
  assert.match(fs.readFileSync(path.join(pui, api.Form1.html), 'utf8'), /<main[^>]*><\/main>/);
});

test('CREATE and EMPTYDIR write normal files with no form into an existing empty folder', (t) => {
  const root = fixture(t);
  const folder = path.join(root, 'new');
  fs.mkdirSync(folder);
  const result = create({ name: 'new', configuration: 'without-form' }, localDestination(root));
  assert.equal(result.status, 'created');
  assert.equal(result.view, 'project');
  assert.equal(result.form, null);
  assert.deepEqual(fs.readdirSync(folder), ['NyanQL']);
  const config = JSON.parse(fs.readFileSync(path.join(folder, 'NyanQL/config.json')));
  assert.deepEqual(config, {name: 'new', Port: 8008, DBType: 'sqlite', DBName: 'project.db'});
});

test('EXISTS preserves a folder containing a hidden file', (t) => {
  const root = fixture(t);
  const folder = path.join(root, 'used');
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, '.keep'), 'existing');
  const result = create({ name: 'used', configuration: 'with-form' }, localDestination(root));
  assert.equal(result.status, 'occupied');
  assert.deepEqual(result.choices, ['choose-another-location', 'cancel']);
  assert.equal(fs.readFileSync(path.join(folder, '.keep'), 'utf8'), 'existing');
  assert.deepEqual(fs.readdirSync(folder), ['.keep']);
});

test('CREATEFAIL identifies completed files and preserves an intervening file', (t) => {
  const root = fixture(t);
  const dest = localDestination(root);
  const writeNew = dest.writeNew;
  dest.writeNew = (relative, text) => {
    if (relative.endsWith('api.json')) {
      fs.writeFileSync(path.join(root, 'new', relative), 'other editor');
    }
    writeNew(relative, text);
  };
  const result = create({ name: 'new', configuration: 'without-form' }, dest);
  assert.equal(result.status, 'failed');
  assert.deepEqual(result.createdFiles, ['NyanQL/config.json']);
  assert.equal(fs.readFileSync(path.join(root, 'new/NyanQL/api.json'), 'utf8'), 'other editor');
  assert.ok(fs.existsSync(path.join(root, 'new/NyanQL/config.json')));
});

test('rejects a path in place of a project name before touching the destination', () => {
  const result = create({ name: '../outside', configuration: 'with-form' }, {
    prepare() { throw new Error('must not be called'); }
  });
  assert.equal(result.status, 'invalid');
});
