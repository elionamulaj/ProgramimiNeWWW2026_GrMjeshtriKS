import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage()
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text())
  })
  page.on('pageerror', (e) => console.log(e))
  for (const [width, height] of [
    [1440, 960],
    [1280, 800],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(600)
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width)
    await page.locator('.hero').waitFor()
    console.log(width, await page.locator('.stats').innerText())
    await page.screenshot({ path: '/tmp/home' + width + '.png' })
    if (width === 1440) await page.screenshot({ path: '/tmp/homeall.jpg', fullPage: true })
  }
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.getByRole('button', { name: 'Fotoja tjetër' }).click()
  await page.waitForTimeout(1500)
  await page.screenshot({ path: '/tmp/kitchen.png' })
  const q = page.locator('.hero input')
  await q.fill('Më rrjedh rubineti')
  await q.press('Enter')
  await page.locator('.pro-card').first().waitFor()
  assert.match(await page.locator('.pro-card').first().innerText(), /Hidraulikë/)
  await page.getByRole('button', { name: 'Harta' }).click()
  await page.locator('.leaflet-container').waitFor()
  await page.waitForTimeout(1800)
  console.log('Pllaka të hartës', await page.locator('.leaflet-tile-loaded').count())
  await page.screenshot({ path: '/tmp/area.png' })
} finally {
  await browser.close()
}
