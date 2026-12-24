import { Locator, Page, expect } from '@playwright/test'
import { APP_PATH } from '../helpers'

/** The MRP Workbench: one row per item, expandable into one row per measure. */
export class WorkbenchPage {
  readonly table: Locator
  readonly itemRows: Locator
  readonly measureRows: Locator
  readonly runStatus: Locator
  readonly createMaterialRequest: Locator

  constructor(readonly page: Page) {
    this.table = page.locator('.mrp-table')
    this.itemRows = this.table.locator('tr.row-header')
    this.measureRows = this.table.locator('tr.row-detail')
    this.runStatus = page.locator('#header-badge')
    this.createMaterialRequest = page.getByRole('button', {
      name: 'Create Material Request',
    })
  }

  async open() {
    await this.page.goto(APP_PATH)
    await expect(this.itemRows.first()).toBeVisible()
  }

  itemRow(itemCode: string): Locator {
    return this.itemRows.filter({ hasText: itemCode })
  }

  columnHeader(title: string): Locator {
    return this.table.locator('th').filter({ hasText: title }).first()
  }

  async filterColumn(title: string, text: string) {
    await this.columnHeader(title).locator('.n-data-table-filter').click()
    const include = this.page.getByPlaceholder(`Search ${title}`).first()
    await include.fill(text)
    await include.press('Enter')
  }

  async expand(itemCode: string) {
    await this.itemRow(itemCode).locator('.n-data-table-expand-trigger').click()
    await expect(this.measureRows.first()).toBeVisible()
  }

  async select(itemCode: string) {
    await this.itemRow(itemCode).locator('.n-checkbox').click()
  }

  async scrollToWeeks() {
    await this.itemRows.first().hover()
    await this.page.mouse.wheel(3000, 0)
  }

  async showMeasure(label: string) {
    await this.page.getByRole('button', { name: 'Show popup' }).click()
    await this.page.getByRole('option', { name: label, exact: true }).click()
  }

  measureRow(label: string): Locator {
    return this.measureRows.filter({ hasText: label }).first()
  }

  async toggleTheme() {
    await this.page.getByRole('button', { name: /ERPNext MRP/ }).click()
    await this.page.getByText('Toggle Theme').click()
  }
}
