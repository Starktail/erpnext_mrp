import { expect, test } from '@playwright/test'
import { APP_PATH, FRAPPE_PASSWORD, FRAPPE_USER } from '../helpers'

test.describe('Login redirect', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('sends a guest to the login page and back', async ({ page }) => {
    await page.goto(`${APP_PATH}/forecast`)
    await expect(page).toHaveURL(
      /\/login\?redirect-to=%2Ferpnext_mrp%2Fforecast/,
    )

    await page.locator('#login_email').fill(FRAPPE_USER)
    await page.locator('#login_password').fill(FRAPPE_PASSWORD)
    await page.locator('#login_password').press('Enter')

    await expect(page).toHaveURL(`${APP_PATH}/forecast`)
    await expect(page.getByRole('heading', { name: 'Forecast' })).toBeVisible()
  })
})
