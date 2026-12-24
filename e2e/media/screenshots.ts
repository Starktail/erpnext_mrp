import { test } from '@playwright/test'
import { APP_PATH } from '../helpers'
import { WorkbenchPage } from '../pages'
import { blurCompanyName } from './privacy'

/** Writes the documentation screenshots: yarn docs:screenshots */
const ITEM = 'MOT-250'

test.describe('Documentation screenshots', () => {
  let workbench: WorkbenchPage

  // Popovers and dialogs fade in, so let them settle before the capture.
  const capture = async (name: string) => {
    await workbench.page.waitForTimeout(800)
    await workbench.page.screenshot({ path: `docs/images/${name}.png` })
  }

  test.beforeEach(async ({ page }) => {
    workbench = new WorkbenchPage(page)
    await blurCompanyName(page)
    await workbench.open()
  })

  test('workbench', async () => {
    await capture('workbench')

    await workbench.scrollToWeeks()
    await capture('workbench_weeks')

    await workbench.showMeasure('Projected On Hand (without Suggested Orders)')
    await workbench.itemRows.first().hover()
    await capture('workbench_projected_on_hand')
  })

  test('filter', async ({ page }) => {
    await workbench
      .columnHeader('Item Group')
      .locator('.n-data-table-filter')
      .click()
    await page.getByPlaceholder('Search Item Group').first().fill('E-Drive')
    await capture('workbench_filter')
  })

  test('expanded item and its drilldowns', async ({ page }) => {
    await workbench.filterColumn('Item Code', ITEM)
    await workbench.expand(ITEM)
    await workbench.scrollToWeeks()
    await capture('workbench_expanded')

    await workbench
      .measureRow('Total Forecast Demand')
      .getByTitle('Click to explain')
      .first()
      .click()
    await page.getByRole('dialog').getByText('Direct forecast:').waitFor()
    await capture('workbench_demand_breakdown')
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'hidden' })

    await workbench
      .measureRow('Scheduled Receipts')
      .getByTitle('Click to see the orders')
      .first()
      .click()
    await page.getByRole('dialog').getByText('Supplier').waitFor()
    await capture('workbench_scheduled_receipts')
  })

  test('material request', async ({ page }) => {
    await workbench.filterColumn('Item Group', 'E-Drive')
    for (const itemCode of ['BAT-500', ITEM, 'CTL-DSP']) {
      await workbench.select(itemCode)
    }
    await workbench.createMaterialRequest.click()
    await page
      .getByRole('dialog')
      .getByText('Item: ' + ITEM)
      .waitFor()
    await capture('workbench_material_request')
  })

  test('dark theme', async () => {
    await workbench.toggleTheme()
    await workbench.scrollToWeeks()
    await capture('workbench_dark')
  })

  test('forecast', async ({ page }) => {
    await page.goto(`${APP_PATH}/forecast`)
    await page.getByText('SR-CITY-7').waitFor()
    await capture('forecast')
  })

  test('settings', async ({ page }) => {
    await page.goto('/app/mrp-settings')
    await page.getByText('Look Ahead').first().waitFor()
    await capture('mrp_settings')
  })
})
