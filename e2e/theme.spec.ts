import { test, expect } from '@playwright/test'

const themes = ['light', 'sepia', 'dark', 'minimal'] as const

const expectedBoards: Record<string, string> = {
  light: 'rgb(242, 239, 233)',
  sepia: 'rgb(239, 230, 211)',
  dark: 'rgb(22, 20, 18)',
  minimal: 'rgb(252, 252, 252)',
}

async function switchTheme(page: import('@playwright/test').Page, theme: string) {
  await page.locator('button[title="Change theme"]').click()
  await page.locator(`[data-theme-option="${theme}"]`).click()
  await page.waitForTimeout(250)
}

test.describe('Theme System E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  test('chrome is visible', async ({ page }) => {
    await expect(page.locator('header')).toContainText('PinDrop')
    await expect(page.locator('button[title="New note (N)"]')).toBeVisible()
    await expect(page.locator('button[title="New stack"]')).toBeVisible()
  })

  test('can create a note and stack', async ({ page }) => {
    await page.locator('button[title="New note (N)"]').click()
    await expect(page.locator('[data-note-id]')).toHaveCount(1)

    await page.locator('button[title="New stack"]').click()
    await expect(page.locator('[data-stack-id]')).toHaveCount(1)
  })

  for (const theme of themes) {
    test(`switches to ${theme} theme`, async ({ page }) => {
      await switchTheme(page, theme)

      const dataTheme = await page.locator('html').getAttribute('data-theme')
      expect(dataTheme).toBe(theme)

      // body background transitions for 0.35s on theme change — poll until settled
      await expect
        .poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
        .toBe(expectedBoards[theme])
    })
  }

  test('undo/redo buttons reflect history', async ({ page }) => {
    const undoBtn = page.locator('button[title*="Undo"]')
    const redoBtn = page.locator('button[title*="Redo"]')

    await expect(undoBtn).toBeDisabled()
    await expect(redoBtn).toBeDisabled()

    await page.locator('button[title="New note (N)"]').click()
    await expect(undoBtn).toBeEnabled()
  })

  test('search palette opens and closes', async ({ page }) => {
    await page.keyboard.press('ControlOrMeta+k')
    const palette = page.locator('[cmdk-root]')
    await expect(palette).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(palette).not.toBeVisible()
  })

  test('dot grid toggle works', async ({ page }) => {
    await page.locator('button[title="More options"]').click()
    await page.getByText('Dot grid').click()
    await page.waitForTimeout(200)

    const bgImage = await page.evaluate(() => {
      const board = document.querySelector('.absolute.inset-0')
      return getComputedStyle(board!).backgroundImage
    })

    expect(bgImage).toContain('radial-gradient')
  })

  test('theme persists across page reload', async ({ page }) => {
    await switchTheme(page, 'dark')

    await page.reload()
    await page.waitForLoadState('networkidle')

    const dataTheme = await page.locator('html').getAttribute('data-theme')
    expect(dataTheme).toBe('dark')
  })
})
