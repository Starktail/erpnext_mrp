import { expect, test } from '@playwright/test'
import { WorkbenchPage } from '../pages'

/** Runs against the demo data: bench --site <site> execute erpnext_mrp.demo.seed */
test.describe('MRP Workbench', () => {
  let workbench: WorkbenchPage

  test.beforeEach(async ({ page }) => {
    workbench = new WorkbenchPage(page)
    await workbench.open()
  })

  test('shows the plan and when MRP last ran', async () => {
    await expect(workbench.runStatus).toContainText('Last run')
    await expect(workbench.page.getByText(/\d+ items/)).toBeVisible()
  })

  test('filters the items by item code', async () => {
    await workbench.filterColumn('Item Code', 'SR-CITY')

    await expect(workbench.itemRows).toHaveCount(1)
    await expect(workbench.itemRow('SR-CITY-7')).toBeVisible()
  })

  test('expands an item into its measures', async () => {
    await workbench.filterColumn('Item Code', 'MOT-250')
    await workbench.expand('MOT-250')

    await expect(
      workbench.measureRows.filter({ hasText: 'Scheduled Receipts' }).first(),
    ).toBeVisible()
    await expect(
      workbench.measureRows.filter({ hasText: 'Total Forecast Demand' }),
    ).toBeVisible()
  })

  test('offers a material request once an item is selected', async ({
    page,
  }) => {
    await expect(workbench.createMaterialRequest).toBeDisabled()

    await workbench.filterColumn('Item Code', 'MOT-250')
    await workbench.select('MOT-250')
    await workbench.createMaterialRequest.click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('Item: MOT-250')
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await expect(dialog).toBeHidden()
  })
})
