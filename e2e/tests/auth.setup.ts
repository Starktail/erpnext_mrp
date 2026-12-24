import { expect, test as setup } from '@playwright/test'
import { FRAPPE_PASSWORD, FRAPPE_USER } from '../helpers'

const authFile = 'e2e/.auth/user.json'

/** Logs in once through the Frappe API and saves the session for the other projects. */
setup('authenticate', async ({ page }) => {
  const login = await page.request.post('/api/method/login', {
    form: { usr: FRAPPE_USER, pwd: FRAPPE_PASSWORD },
  })
  expect(login.ok()).toBeTruthy()

  await page.context().storageState({ path: authFile })
})
