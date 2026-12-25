// Run by local-projects-smoke.py with a temporary server, workspace, and token.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const [workspace, driver] = process.argv.slice(2);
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
    await page.goto('http://127.0.0.1:8090');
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
    fs.appendFileSync(source, '\n<script>window.unsafeProjectCode = true;</script>\n');
    await page.getByLabel('作業フォルダ内のプロジェクト').fill('ブラウザー試験');
    await page.getByRole('button', {name: '開く', exact: true}).click();
    await page.getByText('プロジェクトを開きました。').waitFor();
    assert.match(await page.locator('#source-text').textContent(), /window\.unsafeProjectCode/);
    assert.match(await page.locator('#edit-scope').textContent(), /手書き/);
    assert.equal(await page.evaluate(() => window.unsafeProjectCode), undefined);
    assert.match(fs.readFileSync(source, 'utf8'), /unsafeProjectCode/);
    console.log(`Chrome ${browser.version()}: project write, empty designer, occupied location, cancel and reopen passed.`);
  } finally {
    await browser.close();
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
