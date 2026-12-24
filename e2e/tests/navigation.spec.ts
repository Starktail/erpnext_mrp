import { expect, test } from '@playwright/test'
import { APP_PATH } from '../helpers'
import { WorkbenchPage } from '../pages'

test.describe('Navigation', () => {
  test('opens the forecast from the sidebar', async ({ page }) => {
    await new WorkbenchPage(page).open()

    await page.getByRole('button', { name: 'Forecast' }).click()

    await expect(page).toHaveURL(`${APP_PATH}/forecast`)
    await expect(page.getByRole('heading', { name: 'Forecast' })).toBeVisible()
    await expect(page.getByText('SR-CITY-7')).toBeVisible()
  })

  test('remembers the dark theme', async ({ page }) => {
    await new WorkbenchPage(page).open()

    await page.getByRole('button', { name: /ERPNext MRP/ }).click()
    await page.getByText('Toggle Theme').click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  })
})
