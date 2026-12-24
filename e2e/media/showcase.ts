import { test } from '@playwright/test'
import { WorkbenchPage } from '../pages'
import { Director } from './director'
import { blurCompanyName } from './privacy'

/** Records the annotated showcase: yarn docs:showcase */
const OUTPUT = 'docs/showcase/erpnext_mrp_showcase.webm'
const ITEM = 'MOT-250'

test('showcase', async ({ page }) => {
  const director = new Director(page)
  const workbench = new WorkbenchPage(page)
  const dialog = page.locator('[role=dialog]').last()
  const weekHeaders = workbench.table.locator('th.week-column')
  const measureSelector = page.getByRole('button', { name: 'Show popup' })

  await director.install(
    'MRP Tools for ERPNext',
    'Plan every item, week by week.',
    '/assets/erpnext_mrp/mrp-logo.png',
  )
  await blurCompanyName(page)
  await workbench.open()
  await director.pause(2800)
  await director.showCard(false)

  await director.spotlight([workbench.table])
  await director.say(
    'The MRP Workbench lists every stock item with its planning data.',
  )
  await director.clear()

  await director.zoom(workbench.runStatus, 1.7)
  await director.spotlight([workbench.runStatus])
  await director.say('The header shows when MRP last ran.')
  await director.clear()
  await director.zoom(null)

  await workbench.itemRows.first().hover()
  for (let step = 0; step < 12; step++) {
    await page.mouse.wheel(250, 0)
    await director.pause(60)
  }
  await director.pause(600)
  await director.spotlight([
    weekHeaders.first(),
    weekHeaders.last(),
    workbench.itemRows.nth(14).locator('td.week-column').last(),
  ])
  await director.say('Scroll sideways to see the plan for each calendar week.')
  await director.clear()

  await director.zoom(weekHeaders.nth(2), 1.45)
  await director.say(
    'Blue cells are suggested orders: the quantity to order in that week.',
  )
  await director.clear()
  await director.zoom(null)

  await director.spotlight([measureSelector], 14)
  await director.say('Choose which measure the weekly columns show.', 2600)
  await director.toggle('spotlight', false)
  await director.click(measureSelector)
  await director.click(
    page.getByRole('option', {
      name: 'Projected On Hand (without Suggested Orders)',
      exact: true,
    }),
  )
  await director.zoom(weekHeaders.nth(2), 1.45)
  await director.say(
    'Red cells show a shortage, and amber cells show stock below the safety level.',
    4800,
  )
  await director.clear()
  await director.zoom(null)
  await director.click(measureSelector)
  await director.click(
    page.getByRole('option', { name: 'Suggested Orders', exact: true }),
  )

  await director.click(
    workbench.columnHeader('Item Code').locator('.n-data-table-filter'),
  )
  const search = page.getByPlaceholder('Search Item Code').first()
  await director.type(search, ITEM)
  await director.say('Filter any column to find the items that you need.', 2800)
  await search.press('Enter')
  await director.clear()

  await director.click(
    workbench.itemRow(ITEM).locator('.n-data-table-expand-trigger'),
  )
  await director.spotlight([
    workbench.measureRows.first(),
    workbench.measureRows.last(),
  ])
  await director.say(
    'Expand an item to see how its plan is calculated, one measure per row.',
  )
  await director.clear()

  await director.click(
    workbench
      .measureRow('Total Forecast Demand')
      .getByTitle('Click to explain')
      .first(),
  )
  await director.pause(700)
  await director.spotlight([dialog])
  await director.say(
    'Click a forecast value to see where the demand comes from.',
  )
  await director.clear()
  await page.keyboard.press('Escape')
  await director.pause(600)

  await director.click(
    workbench
      .measureRow('Scheduled Receipts')
      .getByTitle('Click to see the orders')
      .first(),
  )
  await director.pause(700)
  await director.spotlight([dialog])
  await director.say(
    'Click a scheduled receipt to see the purchase orders behind it.',
  )
  await director.clear()
  await page.keyboard.press('Escape')
  await director.pause(600)

  await director.click(page.getByRole('button', { name: 'Clear filters' }))
  await workbench.filterColumn('Item Group', 'E-Drive')
  await director.pause(900)
  for (const itemCode of ['BAT-500', ITEM, 'CTL-DSP']) {
    await director.click(workbench.itemRow(itemCode).locator('.n-checkbox'))
  }
  await director.spotlight([workbench.createMaterialRequest], 10)
  await director.say(
    'Select the items that you want to order, then create the material requests.',
  )
  await director.toggle('spotlight', false)
  await director.click(workbench.createMaterialRequest)
  await director.pause(700)
  await director.spotlight([dialog])
  await director.say('The material requests are grouped by supplier.', 3600)
  await director.clear()
  await director.click(dialog.getByRole('button', { name: 'Cancel' }))

  await director.click(page.getByRole('button', { name: 'Clear filters' }))
  await workbench.toggleTheme()
  await workbench.scrollToWeeks()
  await director.say('The workbench follows your light or dark theme.', 3600)
  await director.clear()

  await director.click(page.getByRole('button', { name: 'Forecast' }))
  await page.getByText('SR-CITY-7').waitFor()
  await director.spotlight([page.locator('.mrp-table')])
  await director.say(
    'The Forecast page shows the forecast demand of each item per month.',
  )
  await director.clear()

  await director.showCard(true)
  await director.pause(2600)

  await page.close()
  await page.video()?.saveAs(OUTPUT)
})
