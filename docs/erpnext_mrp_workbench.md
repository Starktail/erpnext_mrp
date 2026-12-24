# MRP Workbench

The MRP Workbench is the primary user interface for viewing and interacting with the material requirements plan. It shows the plan as a grid of items and weeks, so that planners can find shortages quickly and take action.

![The MRP Workbench](images/workbench.png)

Open it from the **MRP Tools** tile on the apps screen, or go to `/erpnext_mrp`. If you are not logged in, you are sent to the login page and returned to the page you asked for after you log in.

### Layout

-   **Sidebar**: Switches between the **MRP Workbench** and the **Forecast** page, and links to [MRP Settings](erpnext_mrp_run.md#mrp-settings) and this documentation. The menu at the top of the sidebar toggles the light and dark theme, opens the Desk, and logs you out.
-   **Header**: Shows when MRP last ran, and holds the **Rerun MRP** and **Create Material Request** actions.
-   **Toolbar**: Holds the measure selector, the saved filters, **Clear filters**, and the colour legend.
-   **Grid**: Shows one row per stock item. The number of items is shown next to the page controls below the grid.

### The Grid

-   **Rows**: Each primary row is a single stock item. Expand an item to see its detail rows, which show each measure (for example `Scheduled Receipts`, `Total Forecast Demand`, `Suggested Orders`) across the weeks. The measures shown are configurable: see **Variables/Measures Display Settings** in [MRP Settings](erpnext_mrp_run.md#mrp-settings).
-   **Static columns**: `Item Code`, `Item Name`, `Item Group`, `UoM`, `Top-Level BOM`, `Safety Stock`, `Re-order Qty`, `Lead Time`, `Supplier`, `Weeks to Reorder (incl Safety)` and `Weeks to Reorder`. The item code and item name stay in view while you scroll sideways. The lead time and the two reorder columns are shown in weeks or days, depending on **Default Time Unit** in MRP Settings.
-   **Weeks to Reorder**: Shows how much time remains before an order must be placed. A negative value is already late and `0` means order today. The columns show `—` when no shortage is projected in the planning horizon, which means current stock and open purchase and work orders cover all demand.
-   **Weekly columns**: One column per week of the planning horizon, labelled with the calendar week and the date of its Monday (for example `CW 52 / Dec 21`). Scroll sideways to see them.

![The weekly columns show suggested orders](images/workbench_weeks.png)

A gear icon next to an item code means that the item is the parent item of its top-level BOM.

### Choosing a Measure

The measure selector in the toolbar sets which measure the weekly columns show for the item rows. Use it to scan one figure, such as `Suggested Orders` or `Projected On Hand (without Suggested Orders)`, across all items without expanding them.

![Projected stock, with shortages in red and low stock in amber](images/workbench_projected_on_hand.png)

The weekly cells are colour coded:

| Colour | Meaning |
| --- | --- |
| Blue | A **suggested order** greater than zero: place a purchase or work order. |
| Red | A **shortage**: projected stock is below zero. |
| Amber | Projected stock is **below safety stock**, but not below zero. |

### Expanding an Item

Expand an item to see how its plan is calculated, one measure per row. The measure that is selected in the toolbar is shown in bold.

![An expanded item](images/workbench_expanded.png)

Two measures have a drilldown. Their values are underlined with dots:

-   **Total Forecast Demand**: Click a value to see where the demand comes from. The dialog shows the item's own MRP Forecast records and the demand that is exploded from its parent items through their BOMs. Click **Explain ↑** next to a parent item to follow the demand upward.

    ![Where the forecast demand of an item comes from](images/workbench_demand_breakdown.png)

-   **Scheduled Receipts**: Click a value to see the Purchase Orders and Work Orders behind it in that week. Overdue orders are counted in the first week of the plan, and appear there.

    ![The orders behind a scheduled receipt](images/workbench_scheduled_receipts.png)

### Filtering and Sorting

Click the arrow in a column header to sort by that column. Click the funnel icon to filter.

![A column filter](images/workbench_filter.png)

-   **Text columns** (`Item Code`, `Item Name`, `Item Group`, `Top-Level BOM`, `Supplier`) have two inputs. **Include (contains)** shows only the rows whose value contains the term. **Exclude (not contains)** hides the rows whose value contains the term. You can use both together. Press **Enter** or click **Search** to apply, and click **Clear** to reset the column.
-   **Number columns** (`Safety Stock`, `Re-order Qty`, `Lead Time` and the reorder columns) filter on a minimum and a maximum.
-   The funnel icon turns blue while a filter is active. An `x excl` tag appears in the column header while an exclude filter is active.
-   **Clear filters** resets every filter.
-   **Filters** saves, loads and deletes named filter presets. A preset holds the active filters, the sort order and the selected measure. Choose **Save current filters…**, enter a name and click **Save**. When the current filters match a saved preset, the button shows the name of that preset. Presets are stored in the browser, so they are not shared between users or devices.

### Rerunning MRP

-   **Rerun MRP** starts a background job that recalculates the whole plan. A dialog confirms that the job has started and links to the background jobs. The header shows **MRP Running…** while the job runs, and the workbench reloads when it completes.
-   **Settings changed: rerun MRP** appears in the header when a setting on the **Calculation Settings** tab of [MRP Settings](erpnext_mrp_run.md#mrp-settings) changed after the last MRP run, because the plan on screen still reflects the old settings. It clears once MRP has run again. Changes on the display tabs do not trigger it, because they only change how the same results are shown.
-   **Insufficient forecast warning**: When the workbench loads, it checks whether the `MRP Forecast` data covers the full look-ahead period. If not, a dialog shows how many weeks are uncovered and links to the MRP Forecast list. The warning is informational and returns on each page load until the forecast is extended. The check is skipped when **Requirement Based On** is `Open Orders only`.
-   **Out-of-sync indicator**: An amber warning icon next to an item code means that the item's current stock differs from the stock recorded during the last MRP run. Hover over it to see the stored value, the current value and the difference. It clears after the next MRP run.

### Creating Material Requests

1.  **Select rows**: Use the checkboxes to select one or more items that have suggested orders.
2.  **Click Create Material Request**: The button in the header becomes available when at least one row is selected.
3.  **Confirm**: A dialog lists the items, quantities, weeks and suppliers of the material requests that will be created.

    ![Confirming the material requests](images/workbench_material_request.png)

4.  **Creation**: The system creates Purchase-type Material Requests, one per `Default Supplier`. Items without a supplier are grouped into a single request.
5.  **Success**: A final dialog lists the new Material Requests, with links to open them.

### Stockouts

When **Only Suggest Orders That Can Arrive In Time** is enabled in [MRP Settings](erpnext_mrp_run.md#mrp-settings), MRP no longer suggests orders that cannot arrive in time. A shortage inside an item's lead time therefore no longer shows up as a suggested order, even though the item will still run out of stock. The workbench keeps these items in view; all of the following is hidden while the setting is disabled:

-   **Stockout From** column: the first week in which the item's projected stock is below zero, in red. Hover over it for the peak shortage. Its filter has **Only items with a stockout**, which narrows the workbench to the affected items; the filter is saved with filter presets.
-   **Peak Shortage** column: the largest quantity the item falls short by across the look-ahead.
-   Sorting by either column keeps the items with a stockout above the rest in both directions. Shows `—` for items without a stockout.
-   **Stockout indicator**: a red alarm clock next to an item code. Hover over it to see when the stockout starts and how short the item gets. Click it to open the item's open Purchase Orders (for purchased items) and Work Orders (for manufactured items), with the remaining quantity, supplier and due date, each linking to the document. These are the orders to pull forward. Dates already in the past are shown in red as **overdue**. If nothing is inbound, there is no supply to expedite and the item must be ordered immediately.

Only real stockouts count. An item that dips below its safety stock but stays above zero is not flagged.

Stockouts are calculated during the MRP run, so after a change to the calculation settings they are out of date until MRP runs again (see **Rerunning MRP** above). Switching the setting off clears all stockout flags straight away.

### Forecast

The **Forecast** page shows the `MRP Forecast` records as one row per item and one column per month. Use it to check that the forecast covers the planning horizon. Forecast records are created and edited in the MRP Forecast list in the Desk.

![The Forecast page](images/forecast.png)

### Light and Dark Theme

The workbench follows the theme of your operating system. To switch, open the menu at the top of the sidebar and choose **Toggle Theme**. The choice is remembered in the browser.

![The workbench in the dark theme](images/workbench_dark.png)
