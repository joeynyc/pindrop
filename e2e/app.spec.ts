import { test, expect } from '@playwright/test'

test('app loads and renders chrome', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('button[title*="Undo"]')).toBeVisible()
  await expect(page.locator('button[title*="Redo"]')).toBeVisible()
  await expect(page.locator('header')).toContainText('PinDrop')
})

test('can create a new note via dock button', async ({ page }) => {
  await page.goto('/')
  await page.locator('button[title="New note (N)"]').click()
  await expect(page.locator('[data-note-id]')).toHaveCount(1)
})

test('search palette opens with Cmd+K', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('header')).toContainText('PinDrop')
  await page.keyboard.press('ControlOrMeta+k')
  await expect(page.locator('[cmdk-root]')).toBeVisible()
})

test('empty state shows and disappears after first note', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Drop your first note')).toBeVisible()
  await page.getByText('Drop your first note').click()
  await expect(page.locator('[data-note-id]')).toHaveCount(1)
  await expect(page.getByText('Drop your first note')).not.toBeVisible()
})
