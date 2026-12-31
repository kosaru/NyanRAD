// Cold launch the saved demo through the IDE, then stop it from a reloaded tab.
const assert = require('node:assert/strict');
const [driver, ide, preview, database, route] = process.argv.slice(2);
const {chromium} = require(driver || 'playwright-core');

async function main() {
  const browser = await chromium.launch({channel: 'chrome', headless: true});
  try {
    const page = await browser.newPage();
    await page.goto(ide);
    const picker = page.getByRole('dialog', {name: '品目管理を試す'});
    const openPicker = () => page.getByRole('button', {name: '品目管理を試す'}).click();
    const chooseDb = picker.getByLabel('データベース');
    const chooseRoute = picker.getByLabel('接続経路');
    const stop = picker.getByRole('button', {name: '停止', exact: true});
    const link = picker.getByRole('link', {name: /品目管理を開く/});
    await openPicker();
    await picker.getByRole('status').getByText('停止中', {exact: true}).waitFor();
    assert.equal(await chooseDb.inputValue(), 'sqlite');
    assert.equal(await chooseRoute.inputValue(), 'direct');
    await chooseDb.selectOption(database);
    await chooseRoute.selectOption(route);
    await picker.getByRole('button', {name: '実行', exact: true}).click();
    await link.waitFor();
    assert.equal(await link.getAttribute('href'), preview + '/Form1');
    const [app] = await Promise.all([page.waitForEvent('popup'), link.click()]);
    await app.getByRole('cell', {name: 'ボールペン'}).waitFor();

    const add = app.getByRole('button', {name: '新しい品目'});
    const stock = app.locator('#Stock');
    const notice = app.locator('#SaveResult');
    for (const name of ['起動確認', '削除確認']) {
      await add.click();
      await app.locator('#ItemName').fill(name);
      await app.locator('#Warehouse').fill('札幌');
      await stock.fill('4');
      await app.getByRole('button', {name: '登録', exact: true}).click();
      await notice.getByText(/登録しました/).waitFor();
      const row = app.locator('tbody tr').filter({hasText: name});
      await row.getByRole('button').click();
      await stock.fill('9');
      await app.getByRole('button', {name: '保存', exact: true}).click();
      await notice.getByText(/在庫を 9 に保存しました/).waitFor();
      await row.getByRole('cell', {name: '9', exact: true}).waitFor();
      if (name === '削除確認') {
        await row.getByRole('button').click();
        app.once('dialog', dialog => dialog.accept());
        await app.getByRole('button', {name: '削除', exact: true}).click();
        await notice.getByText(/削除しました/).waitFor();
        await row.waitFor({state: 'detached'});
      }
    }
    await page.reload();
    await openPicker();
    await link.waitFor();
    assert.equal(await chooseDb.inputValue(), database);
    assert.equal(await chooseRoute.inputValue(), route);
    await stop.click();
    await picker.getByRole('status').getByText('停止中', {exact: true}).waitFor();
    assert.equal(await link.isVisible(), false);
    assert.equal(await stop.isVisible(), false);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
