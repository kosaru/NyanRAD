// Run by local-projects-smoke.py with a temporary server, workspace, and token.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const [workspace, driver, origin = 'http://127.0.0.1:8090'] = process.argv.slice(2);
const { chromium } = require(driver || 'playwright-core');
const token = fs.readFileSync(0, 'utf8').trim();

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  });
  try {
    const page = await browser.newPage();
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
    await external.close();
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
    fs.writeFileSync(source, artifact);
    await page.getByLabel('作業フォルダ内のプロジェクト').fill('ブラウザー試験');
    await page.getByRole('button', {name: '開く', exact: true}).click();
    await page.locator('#form-canvas').getByText('受付を登録').waitFor();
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
    console.log('Designer: drag to place, drag to move and resize, properties, validation, boundary warning, and normal HTML download passed.');
    console.log(`Chrome ${browser.version()}: project write, empty designer, occupied location, cancel and reopen passed.`);
  } finally {
    await browser.close();
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
