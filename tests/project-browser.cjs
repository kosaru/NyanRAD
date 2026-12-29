// Run by local-projects-smoke.py with a temporary server, workspace, and token.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const [workspace, driver, origin = 'http://127.0.0.1:8090', publicDirectory, stockForm, sqliteFile, dbChoice, routeChoice] = process.argv.slice(2);
const { chromium } = require(driver || 'playwright-core');
const token = fs.readFileSync(0, 'utf8').trim();

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  });
  try {
    const page = await browser.newPage({viewport: {width: 1440, height: 900}});
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(origin);
    const palette = page.locator('#palette');
    const canvas = page.locator('#form-canvas');
    assert.equal(await palette.getByRole('button').count(), 7);
    await palette.getByRole('button', {name: 'ボタン', exact: true}).dragTo(canvas, {targetPosition: {x: 136, y: 86}});
    const properties = page.locator('#control-properties');
    await properties.getByLabel('表示文字').fill('受付を登録');
    await properties.getByLabel('表示文字').press('Tab');
    assert.equal(await properties.getByLabel('左', {exact:true}).inputValue(), '136');
    const item = page.locator('.design-control.selected');
    const bounds = await item.boundingBox();
    await page.mouse.move(bounds.x + 20, bounds.y + 10);
    await page.mouse.down();
    await page.mouse.move(bounds.x + 46, bounds.y + 37, {steps: 5});
    await page.mouse.up();
    assert.equal(await properties.getByLabel('左', {exact:true}).inputValue(), '162');
    const grip = await item.locator('.resize-grip').boundingBox();
    await page.mouse.move(grip.x + 5, grip.y + 5);
    await page.mouse.down();
    await page.mouse.move(grip.x + 25, grip.y + 17, {steps: 4});
    await page.mouse.up();
    assert.equal(await properties.getByLabel('幅', {exact:true}).inputValue(), '120');
    await properties.getByLabel('幅', {exact:true}).fill('-1');
    await properties.getByLabel('幅', {exact:true}).press('Tab');
    assert.equal(await properties.getByLabel('幅', {exact:true}).inputValue(), '120');
    await page.locator('#property-error').getByText(/整数/).waitFor();
    await properties.getByLabel('左', {exact:true}).fill('610');
    await properties.getByLabel('左', {exact:true}).press('Tab');
    await page.getByText('フォームの外にはみ出した部品があります。').waitFor();
    await properties.getByLabel('左', {exact:true}).fill('162');
    await properties.getByLabel('左', {exact:true}).press('Tab');
    async function place(label, x, y) {
      await palette.getByRole('button', {name: label, exact: true}).click();
      await canvas.click({position: {x, y}});
      assert.equal(await properties.locator('#control-kind').textContent(), label);
    }
    async function field(scope, label, value) {
      const input = scope.getByLabel(label, {exact:true});
      await input.fill(value);
      await input.press('Tab');
    }
    await place('入力欄', 30, 20);
    await field(properties, '案内文字', '氏名を入力');
    await properties.getByLabel('読み取り専用').check();
    await place('ラベル', 20, 65);
    await properties.getByLabel('対応する入力').selectOption('Text1');
    await place('チェック', 260, 140);
    await properties.getByLabel('初期状態でチェック').check();
    await place('選択欄', 30, 140);
    const options = properties.locator('#option-properties');
    const firstOption = options.getByRole('group', {name: '選択肢 1'});
    await field(firstOption, '表示', '東京');
    await field(firstOption, '値', 'tokyo');
    await options.getByRole('button', {name:'選択肢を追加'}).click();
    const secondOption = options.getByRole('group', {name: '選択肢 2'});
    await field(secondOption, '表示', '大阪');
    await field(secondOption, '値', 'osaka');
    await options.getByLabel('初期選択').selectOption('1');
    await secondOption.getByRole('button', {name:'選択肢 2を上へ'}).click();
    assert.equal(await options.getByLabel('初期選択').inputValue(), '0');
    await place('一覧表', 30, 205);
    const columns = properties.locator('#column-properties');
    await columns.getByRole('button', {name:'列を追加'}).click();
    const column = columns.getByRole('group', {name: '列 2'});
    await field(column, '列名', 'amount');
    await field(column, '見出し', '金額');
    await field(column, '列幅', '82');
    await field(column, '列幅', '0');
    assert.equal(await column.getByLabel('列幅').inputValue(), '82');
    await column.getByRole('button', {name:'列 2を上へ'}).click();
    await page.getByRole('button', {name: 'HTMLソース', exact: true}).click();
    assert.match(await page.locator('#generated-html').inputValue(), /left:162px[^"]*width:120px[^"]*" type="button">受付を登録/);
    const downloading = page.waitForEvent('download');
    await page.getByRole('button', {name: 'HTMLをダウンロード'}).click();
    const generated = await downloading;
    assert.equal(generated.suggestedFilename(), 'Form1.html');
    const artifact = fs.readFileSync(await generated.path(), 'utf8');
    assert.equal(artifact, await page.locator('#generated-html').inputValue());
    const external = await browser.newPage();
    await external.setContent(artifact);
    await external.getByRole('button', {name: '受付を登録'}).waitFor();
    assert.equal(await external.locator('#Select1').inputValue(), 'osaka');
    assert.deepEqual(await external.locator('#Select1 option').allTextContents(), ['大阪', '東京']);
    assert.equal(await external.locator('#Check1').isChecked(), true);
    assert.equal(await external.locator('#Text1').getAttribute('placeholder'), '氏名を入力');
    assert.equal(await external.locator('#Text1').isEditable(), false);
    assert.equal(await external.locator('#Label1').getAttribute('for'), 'Text1');
    assert.deepEqual(await external.locator('#Table1 th').allTextContents(), ['金額','項目']);
    assert.equal(await external.locator('#Table1 col').first().getAttribute('style'), 'width:82px');
    await external.close();
    const formProperties = page.locator('#form-properties');
    await page.getByRole('button', {name:'Form1.html', exact:true}).click();
    await field(formProperties, 'フォーム名', 'Order');
    await field(formProperties, '画面タイトル', '受付フォーム');
    await field(formProperties, 'フォームの幅', '580');
    await field(formProperties, 'フォームの高さ', '370');
    await field(formProperties, '背景色', '#cfe8fb');
    await field(formProperties, 'フォームの幅', '0');
    assert.equal(await formProperties.getByLabel('フォームの幅').inputValue(), '580');
    await page.locator('#form-canvas [aria-label="ボタン Button1"]').dblclick();
    await page.locator('#event-body').waitFor();
    assert.equal(await page.locator('#event-name').inputValue(), 'Click');
    assert.equal(await page.locator('#event-body').inputValue(), '');
    await page.getByRole('button', {name:'HTMLソース', exact:true}).click();
    assert.doesNotMatch(await page.locator('#generated-html').inputValue(), /data-event="Click"/);
    await page.getByRole('button', {name:'コード', exact:true}).click();
    await page.locator('#event-body').fill('if (');
    assert.equal(await page.locator('#download-html').isEnabled(), false);
    const clickBody = 'target.textContent = document.title + " / " + event.type;';
    await page.locator('#event-body').fill(clickBody);
    await page.locator('#event-target').selectOption('Order');
    assert.equal(await page.locator('#event-name').inputValue(), 'Load');
    const loadBody = 'target.dataset.loaded = String(Number(target.dataset.loaded || 0) + 1);';
    await page.locator('#event-body').fill(loadBody);
    await page.locator('#event-target').selectOption('Select1');
    assert.equal(await page.locator('#event-name').inputValue(), 'Change');
    await page.locator('#event-body').fill('target.dataset.chosen = value;');
    await page.getByRole('button', {name:'デザイン', exact:true}).click();
    await page.locator('#form-canvas [aria-label="一覧表 Table1"]').click();
    await field(properties, '行キー', 'id');
    const rows = [
      {id: 101, amount: 1200, column1: '東京', extra: {active: true}},
      {id: 'B-2', amount: 950, column1: '大阪'}
    ];
    await field(properties, '行データ（JSON）', JSON.stringify(rows));
    await page.locator('#form-canvas [aria-label="一覧表 Table1"]').dblclick();
    assert.equal(await page.locator('#event-name').inputValue(), 'RowSelect');
    const rowBody = 'target.dataset.result = JSON.stringify({ ...value, type: event.type }); value.row.amount = 0;';
    await page.locator('#event-body').fill(rowBody);
    await page.getByRole('button', {name:'プレビュー', exact:true}).click();
    const preview = page.frameLocator('#form-preview iframe');
    await preview.getByRole('button', {name:'2行目を選択'}).click();
    assert.deepEqual(JSON.parse(await preview.locator('#Table1').getAttribute('data-result')),
      {key:'B-2', row:rows[1], rowNumber:2, keyMode:'field', type:'click'});
    assert.equal(await page.locator('#Table1[data-result]').count(), 0);
    await page.getByRole('button', {name:'閉じる', exact:true}).click();
    await page.getByRole('button', {name:'デザイン', exact:true}).click();
    await page.locator('#form-canvas [aria-label="ボタン Button1"]').click();
    await field(properties, '名前', 'Register');
    await page.locator('#form-canvas [aria-label="ボタン Register"]').dblclick();
    assert.equal(await page.locator('#event-body').inputValue(), clickBody);
    await page.getByRole('button', {name:'HTMLソース', exact:true}).click();
    const eventArtifact = await page.locator('#generated-html').inputValue();
    assert.match(eventArtifact, /<title>受付フォーム<\/title>/);
    assert.match(eventArtifact, /width: 580px; height: 370px; overflow: hidden; background-color: #cfe8fb/);
    assert.match(eventArtifact, /data-target="Register" data-event="Click"/);
    assert.match(eventArtifact, /data-target="Order" data-event="Load"/);
    if (publicDirectory) {
      fs.writeFileSync(path.join(publicDirectory, 'event-fixture.html'), eventArtifact);
      const runningForm = await browser.newPage();
      await runningForm.goto(origin + '/assets/event-fixture.html');
      await runningForm.locator('#Order[data-loaded="1"]').waitFor();
      await runningForm.locator('#Register').click();
      await runningForm.getByText('受付フォーム / click').waitFor();
      await runningForm.locator('#Select1').selectOption('tokyo');
      await runningForm.locator('#Select1[data-chosen="tokyo"]').waitFor();
      const runtimeTable = runningForm.locator('#Table1');
      const firstRow = runtimeTable.getByRole('button', {name:'1行目を選択'});
      await firstRow.focus();
      await firstRow.press('Enter');
      const expected = {key:101, row:rows[0], rowNumber:1, keyMode:'field', type:'click'};
      assert.deepEqual(JSON.parse(await runtimeTable.getAttribute('data-result')), expected);
      await firstRow.click();
      assert.deepEqual(JSON.parse(await runtimeTable.getAttribute('data-result')), expected);
      await runtimeTable.evaluate((table, data) => {
        table.removeAttribute('data-result');
        table.dispatchEvent(new CustomEvent('rowschange', {detail:data}));
      }, rows.toReversed());
      assert.equal(await runtimeTable.locator('[aria-pressed="true"]').count(), 0);
      assert.equal(await runtimeTable.getAttribute('data-result'), null);
      await firstRow.click();
      assert.equal(JSON.parse(await runtimeTable.getAttribute('data-result')).key, 'B-2');
      for (const [invalid, issue] of [[[{id: 8},{id: 8}], /重複/], [[{id: 8},{}], /空欄/]]) {
        await runtimeTable.evaluate((table, data) => {
          table.removeAttribute('data-result');
          table.dispatchEvent(new CustomEvent('rowschange', {detail:data}));
        }, invalid);
        await runtimeTable.getByRole('status').getByText(issue).waitFor();
        assert.equal(await firstRow.isDisabled(), true);
        await runtimeTable.locator('tbody td').last().click();
        assert.equal(await runtimeTable.getAttribute('data-result'), null);
      }
      await runningForm.close();
      const indexForm = await browser.newPage();
      fs.writeFileSync(path.join(publicDirectory, 'index-fixture.html'), eventArtifact.replace(' data-row-key="id"', ''));
      await indexForm.goto(origin + '/assets/index-fixture.html');
      await indexForm.getByText('現在の行番号（1から）').waitFor();
      await indexForm.getByRole('button', {name:'2行目を選択'}).click();
      assert.deepEqual(JSON.parse(await indexForm.locator('#Table1').getAttribute('data-result')),
        {key:2, row:rows[1], rowNumber:2, keyMode:'index', type:'click'});
      await indexForm.close();
    }
    page.on('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', {name: '新規・開く'}).click();
    await page.getByLabel('プロジェクト名').fill('ブラウザー試験');
    await page.getByLabel('操作キー').fill(token);
    assert.equal(await page.locator('#destination').textContent(), '作業フォルダ / ブラウザー試験');
    assert.equal(await page.getByLabel('操作キー').getAttribute('name'), null);
    await page.getByRole('button', { name: '作成', exact: true }).click();
    await page.getByText('プロジェクトを作成しました。').waitFor();
    await page.getByRole('heading', { name: 'Form1' }).waitFor();
    assert.ok(fs.existsSync(path.join(workspace, 'ブラウザー試験/NyanPUI/html/forms/Form1.html')));
    await page.getByRole('button', { name: '作成', exact: true }).click();
    await page.getByRole('button', { name: '別の場所を選ぶ' }).click();
    assert.ok(await page.getByLabel('作業フォルダ内の保存場所').evaluate((input) => input === document.activeElement));
    await page.getByRole('button', { name: '中止' }).click();
    await page.getByText('新規作成を中止しました。').waitFor();
    const source = path.join(workspace, 'ブラウザー試験/NyanPUI/html/forms/Form1.html');
    const {formHTML, newControl} = await import('../app/web/form-source.mjs');
    const legacy = formHTML('Form1', [
      {...newControl('select', 20, 24, []), text: '旧版の選択肢'},
      {...newControl('table', 20, 95, []), text: '旧版の見出し'}
    ], true);
    fs.writeFileSync(source, legacy);
    await page.getByLabel('作業フォルダ内のプロジェクト').fill('ブラウザー試験');
    await page.getByRole('button', {name: '開く', exact: true}).click();
    await page.locator('#form-canvas').getByText('旧版の見出し').waitFor();
    await page.locator('#form-canvas [aria-label="選択欄 Select1"]').click();
    assert.equal(await page.locator('#option-rows input[data-field="label"]').first().inputValue(), '旧版の選択肢');
    assert.equal(fs.readFileSync(source, 'utf8'), legacy);
    fs.writeFileSync(source, artifact);
    await page.getByRole('button', {name: '新規・開く'}).click();
    await page.getByRole('button', {name: '開く', exact: true}).click();
    await page.locator('#form-canvas').getByText('受付を登録').waitFor();
    await page.locator('#form-canvas [aria-label="選択欄 Select1"]').click();
    assert.equal(await page.getByLabel('初期選択').inputValue(), '0');
    assert.equal(await page.locator('#option-rows input[data-field="value"]').first().inputValue(), 'osaka');
    fs.writeFileSync(source, eventArtifact);
    await page.getByRole('button', {name: '新規・開く'}).click();
    await page.getByRole('button', {name: '開く', exact: true}).click();
    await page.getByRole('heading', {name: 'Order', exact:true}).waitFor();
    assert.equal(await page.locator('#form-properties').getByLabel('画面タイトル').inputValue(), '受付フォーム');
    assert.equal(await page.locator('[data-loaded]').count(), 0);
    await page.locator('#form-canvas [aria-label="ボタン Register"]').dblclick();
    assert.equal(await page.locator('#event-body').inputValue(), clickBody);
    await page.locator('#event-target').selectOption('Table1');
    assert.equal(await page.locator('#event-body').inputValue(), rowBody);
    await page.getByRole('button', {name:'デザイン', exact:true}).click();
    await page.locator('#form-canvas [aria-label="一覧表 Table1"]').click();
    assert.equal(await properties.getByLabel('行キー', {exact:true}).inputValue(), 'id');
    assert.deepEqual(JSON.parse(await properties.getByLabel('行データ（JSON）', {exact:true}).inputValue()), rows);
    fs.appendFileSync(source, '\n<script>window.unsafeProjectCode = true;</script>\n');
    await page.getByRole('button', {name: '新規・開く'}).click();
    await page.getByRole('button', {name: '開く', exact: true}).click();
    await page.getByText('プロジェクトを開きました。').waitFor();
    assert.match(await page.locator('#source-text').textContent(), /window\.unsafeProjectCode/);
    assert.match(await page.locator('#edit-scope').textContent(), /手書き/);
    assert.equal(await page.evaluate(() => window.unsafeProjectCode), undefined);
    assert.match(fs.readFileSync(source, 'utf8'), /unsafeProjectCode/);
    assert.equal(await page.locator('#designer').isVisible(), false);
    assert.deepEqual(errors, []);
    if (stockForm) {
      const sqlitePage = await browser.newPage();
      await sqlitePage.goto(origin);
      await sqlitePage.locator('#palette').getByRole('button', {name:'一覧表', exact:true}).click();
      await sqlitePage.locator('#form-canvas').click({position:{x:30,y:40}});
      await sqlitePage.getByLabel('データ元').selectOption('sqlite');
      assert.equal(await sqlitePage.getByLabel('行キー').inputValue(), 'id');
      await sqlitePage.locator('#form-canvas [aria-label="一覧表 Table1"]').dblclick();
      await sqlitePage.locator('#event-body').fill('target.caption.querySelector("output").textContent = JSON.stringify(value);');
      await sqlitePage.getByRole('button', {name:'HTMLソース', exact:true}).click();
      const html = await sqlitePage.locator('#generated-html').inputValue();
      assert.match(html, /data-source="sqlite"/);
      assert.doesNotMatch(html, /ボールペン|data-rows=|Authorization/);
      await sqlitePage.getByRole('button', {name:'プレビュー', exact:true}).click();
      const frame = sqlitePage.frameLocator('#form-preview iframe');
      await frame.getByText('ボールペン',{exact:true}).waitFor();
      await frame.getByRole('button',{name:'2行目を選択'}).click();
      assert.deepEqual(JSON.parse(await frame.locator('output').textContent()),{
        key:204,row:{id:204,name:'ボールペン',stock:18,warehouse:'大阪'},rowNumber:2,keyMode:'field'
      });
      await frame.getByRole('button', {name:'再読込'}).click();
      await frame.getByText('ボールペン',{exact:true}).waitFor();
      assert.equal(await frame.locator('[aria-pressed="true"]').count(),0);
      assert.equal(await frame.locator('output').textContent(),'');
      await sqlitePage.route('**/sqlite-items', (route) =>
        route.fulfill({status:503, json:{success:false,error:'試験用の切断'}}));
      await frame.getByRole('button', {name:'再読込'}).click();
      await frame.getByRole('status').filter({hasText:'試験用の切断'}).waitFor();
      assert.equal(await frame.locator('tbody tr').count(),0);

      const oneRow = async (id) => {
        assert.match(String(id), /^\d+$/);
        if (sqliteFile) {
          return execFileSync('/usr/bin/sqlite3', ['-readonly', sqliteFile,
            `SELECT name, stock, warehouse FROM items WHERE id = ${id}`], {encoding: 'utf8'}).trim();
        }
        const {rows} = await fetch(stockForm + '/sqlite-items').then((response) => response.json());
        const row = rows.find((candidate) => candidate.id === Number(id));
        return row ? [row.name, row.stock, row.warehouse].join('|') : '';
      };
      await sqlitePage.unroute('**/sqlite-items');
      await sqlitePage.locator('#form-preview form button').click();
      await sqlitePage.locator('#show-item-demo').click();
      const picker = sqlitePage.getByRole('dialog', {name: '品目管理を試す'});
      const database = picker.getByLabel('データベース');
      const route = picker.getByLabel('接続経路');
      assert.equal(await database.inputValue(), 'sqlite');
      assert.equal(await route.inputValue(), 'direct');
      await database.selectOption(dbChoice);
      await route.selectOption(routeChoice);
      await picker.getByRole('button', {name:'実行', exact:true}).click();
      const link = picker.getByRole('link', {name:'品目管理を開く（別タブ）'});
      await link.waitFor();
      assert.equal(await link.getAttribute('href'), stockForm + '/Form1');
      const [stockPage] = await Promise.all([sqlitePage.waitForEvent('popup'), link.click()]);
      await stockPage.waitForLoadState();
      assert.equal(stockPage.url(), stockForm + '/Form1');
      await route.selectOption(routeChoice === 'direct' ? 'nyan8' : 'direct');
      assert.equal(await link.isVisible(), false);
      await picker.getByRole('button', {name:'実行', exact:true}).click();
      await picker.getByRole('status').getByText(/設定されていません/).waitFor();
      assert.equal(await link.count(), 0);
      const save = stockPage.getByRole('button', {name:'保存', exact:true});
      const stockField = stockPage.locator('#Stock');
      const item = stockPage.locator('tbody tr').filter({hasText:'ボールペン'});
      await item.waitFor();
      assert.equal(await save.isDisabled(), true);
      await item.getByRole('button').click();
      assert.equal(await stockPage.locator('#ItemName').inputValue(), 'ボールペン');
      assert.equal(await stockField.inputValue(), '18');
      await stockField.fill('-4');
      await save.click();
      await stockPage.locator('#SaveResult').getByText(/整数/).waitFor();
      await stockField.fill('27');
      await save.click();
      await stockPage.locator('#SaveResult').getByText('ボールペンの在庫を 27 に保存しました。').waitFor();
      await item.getByText('27', {exact:true}).waitFor();
      assert.equal(await oneRow(204), 'ボールペン|27|大阪');
      assert.equal(await save.isDisabled(), true);
      await stockPage.reload();
      await item.getByText('27', {exact:true}).waitFor();
      await item.getByRole('button').click();
      assert.equal(await stockField.inputValue(), '27');
      await stockField.fill('18');
      await stockPage.route('**/sqlite-stock', (route) =>
        route.fulfill({status:503,json:{success:false,error:'試験用の切断'}}), {times:1});
      await save.click();
      await stockPage.locator('#SaveResult').getByText('試験用の切断').waitFor();
      assert.equal(await stockField.inputValue(), '18');
      assert.equal(await save.isEnabled(), true);
      await item.getByText('27', {exact:true}).waitFor();
      await save.click();
      await item.getByText('18', {exact:true}).waitFor();

      const remove = stockPage.getByRole('button', {name:'削除', exact:true});
      const add = stockPage.getByRole('button', {name:'新しい品目', exact:true});
      const register = stockPage.getByRole('button', {name:'登録', exact:true});
      const added = stockPage.locator('tbody tr').filter({hasText:'新しい試用品'});
      const notice = stockPage.locator('#SaveResult');
      assert.equal(await remove.isDisabled(), true);
      await add.click();
      await stockField.fill('0');
      await register.click();
      await notice.getByText('品目名と倉庫を入力してください。').waitFor();
      await stockPage.locator('#ItemName').fill('新しい試用品');
      await stockPage.locator('#Warehouse').fill('札幌');
      await register.click();
      await notice.getByText(/登録しました/).waitFor();
      await added.getByText('札幌', {exact:true}).waitFor();
      await stockPage.reload();
      await added.getByRole('button').click();
      assert.equal(await stockField.inputValue(), '0');
      const id = await added.locator('td').nth(1).textContent();
      assert.equal(await oneRow(id), '新しい試用品|0|札幌');
      stockPage.once('dialog', async (dialog) => {
        assert.equal(dialog.type(), 'confirm');
        assert.match(dialog.message(), new RegExp('新しい試用品.*' + id));
        await dialog.dismiss();
      });
      await remove.click();
      await notice.getByText('削除を取り消しました。').waitFor();
      assert.equal(await added.count(), 1);
      assert.equal(await oneRow(id), '新しい試用品|0|札幌');
      stockPage.once('dialog', (dialog) => dialog.accept());
      await remove.click();
      await notice.getByText('新しい試用品を削除しました。').waitFor();
      await added.waitFor({state:'detached'});
      assert.equal(await oneRow(id), '');
      await stockPage.reload();
      await item.waitFor();
      assert.equal(await added.count(), 0);
      if (!sqliteFile) {
        // Keep one browser-written DuckDB row for the offline persistence check.
        await add.click();
        await stockPage.locator('#ItemName').fill('Chrome試用品');
        await stockPage.locator('#Warehouse').fill('札幌');
        await stockField.fill('5');
        await register.click();
        await notice.getByText(/登録しました/).waitFor();
        const persisted = stockPage.locator('tbody tr').filter({hasText:'Chrome試用品'});
        await persisted.getByRole('button').click();
        await stockField.fill('9');
        await save.click();
        await notice.getByText(/在庫を 9 に保存しました/).waitFor();
        await persisted.getByRole('cell', {name:'9', exact:true}).waitFor();
      }
      await stockPage.close();
      await sqlitePage.close();
      console.log('Chrome: registration, update, cancellation and confirmation of deletion, and persistent read passed.');
    }
    console.log('Designer: placement, control and form properties, event editing, generated HTML and native event execution, and reopen passed.');
    console.log(`Chrome ${browser.version()}: project write, empty designer, occupied location, cancel and reopen passed.`);
  } finally {
    await browser.close();
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
