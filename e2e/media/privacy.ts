import { Page } from '@playwright/test'

/** The subtitle of the sidebar header, which shows the company of the site. */
const COMPANY_NAME = 'button.h-12 div.mt-1.text-sm'

/** Blurs the company name on every page load, so that published media do not show it. */
export async function blurCompanyName(page: Page) {
  await page.addInitScript((selector) => {
    document.addEventListener('DOMContentLoaded', () => {
      const style = document.createElement('style')
      style.textContent = `${selector} { filter: blur(7px); }`
      document.head.append(style)
    })
  }, COMPANY_NAME)
}
