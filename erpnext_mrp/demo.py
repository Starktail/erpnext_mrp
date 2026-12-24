"""Demo data for screenshots, the showcase recording and the UI tests.

Run with: bench --site <site> execute erpnext_mrp.demo.seed
"""

import random
from datetime import timedelta

import frappe
from frappe.utils import add_days, getdate, today

from erpnext_mrp.mrp.tasks.mrp_run import get_mrp_run_job_type, mrp_run

SUPPLIERS = [
	"Rhein Cycle Parts GmbH",
	"Alpen Komponenten AG",
	"Nordsee Rubber BV",
	"Formosa Frame Works",
	"Volta Drive Systems",
]
RHEIN, ALPEN, NORDSEE, FORMOSA, VOLTA = SUPPLIERS
CUSTOMERS = ["Radhaus Koeln", "Velo Zentrum Berlin", "Pedalwerk Hamburg"]
ITEM_GROUPS = ["Bikes", "Sub-Assemblies", "Components", "E-Drive"]

# code, name, group, lead time days, safety stock, min order qty, rate, supplier, opening stock
ITEMS = [
	("SR-CITY-7", "City Cruiser 7-Speed", "Bikes", 5, 4, 2, 420, None, 34),
	("SR-GRAVEL-11", "Gravel Explorer 11-Speed", "Bikes", 7, 3, 2, 780, None, 16),
	("SR-ECOM-500", "E-Commuter 500", "Bikes", 10, 2, 1, 1450, None, 7),
	("SA-WHEEL-F28", "Front Wheel 28 inch", "Sub-Assemblies", 3, 6, 4, 48, None, 38),
	("SA-WHEEL-R28", "Rear Wheel 28 inch", "Sub-Assemblies", 3, 6, 4, 62, None, 30),
	("SA-DRIVE-7", "Drivetrain Kit 7-Speed", "Sub-Assemblies", 4, 5, 5, 74, None, 26),
	("SA-DRIVE-11", "Drivetrain Kit 11-Speed", "Sub-Assemblies", 4, 4, 4, 168, None, 9),
	("SA-BRAKE-D", "Hydraulic Disc Brake Set", "Sub-Assemblies", 3, 6, 4, 96, None, 14),
	("SA-EDRIVE-500", "E-Drive Unit 500 Wh", "E-Drive", 6, 2, 2, 690, None, 3),
	("FR-CITY-M", "Refurbished City Frame M", "Components", 35, 8, 10, 110, FORMOSA, 22),
	("FR-GRAVEL-M", "Alloy Gravel Frame M", "Components", 42, 6, 10, 260, FORMOSA, 9),
	("FR-ECOM-M", "E-Commuter Frame M (motor mount)", "Components", 49, 4, 6, 340, FORMOSA, 5),
	("RIM-28-DW", "Rim 28 inch Double Wall", "Components", 14, 30, 40, 14.5, RHEIN, 120),
	("SPK-264", "Spoke Set 264 mm (36 pcs)", "Components", 10, 30, 50, 6.2, RHEIN, 160),
	("HUB-F-QR", "Front Hub Quick Release", "Components", 14, 15, 20, 11, ALPEN, 70),
	("HUB-R-7", "Rear Hub Cassette 7-11 Speed", "Components", 21, 15, 20, 19.5, ALPEN, 18),
	("TYR-28-40", "Tyre 28 x 1.6 Puncture Guard", "Components", 7, 40, 50, 13.9, NORDSEE, 95),
	("TUB-28-SV", "Inner Tube 28 inch Schrader", "Components", 7, 60, 100, 2.4, NORDSEE, 260),
	("CHN-7", "Chain 7-Speed 116 Links", "Components", 10, 20, 25, 7.8, ALPEN, 75),
	("CHN-11", "Chain 11-Speed 118 Links", "Components", 10, 12, 20, 21, ALPEN, 24),
	("CAS-7-1428", "Cassette 7-Speed 14-28T", "Components", 14, 15, 20, 12.4, ALPEN, 48),
	("CAS-11-1142", "Cassette 11-Speed 11-42T", "Components", 21, 10, 10, 54, ALPEN, 12),
	("DER-R-7", "Rear Derailleur 7-Speed", "Components", 14, 15, 20, 16, ALPEN, 52),
	("DER-R-11", "Rear Derailleur 11-Speed Clutch", "Components", 28, 8, 10, 68, ALPEN, 6),
	("CRK-170", "Crankset 170 mm 42T", "Components", 14, 15, 15, 29, ALPEN, 60),
	("BRK-CAL", "Hydraulic Brake Caliper", "Components", 21, 20, 20, 24, RHEIN, 30),
	("BRK-ROT-160", "Brake Rotor 160 mm", "Components", 10, 25, 30, 9.5, RHEIN, 70),
	("BRK-LEV", "Hydraulic Brake Lever Pair", "Components", 21, 12, 10, 31, RHEIN, 16),
	("SAD-COMF", "Comfort Saddle", "Components", 7, 15, 20, 17, RHEIN, 85),
	("HBR-680", "Handlebar 680 mm with Grips", "Components", 7, 15, 20, 15.5, RHEIN, 60),
	("PED-PLAT", "Platform Pedal Pair", "Components", 7, 20, 30, 8.9, RHEIN, 110),
	("LGT-SET", "LED Light Set StVZO", "Components", 10, 20, 25, 18, NORDSEE, 28),
	("MOT-250", "Mid-Drive Motor 250 W", "E-Drive", 56, 3, 5, 410, VOLTA, 4),
	("BAT-500", "Battery Pack 500 Wh", "E-Drive", 63, 3, 5, 245, VOLTA, 3),
	("CTL-DSP", "Controller and Display Unit", "E-Drive", 35, 4, 5, 58, VOLTA, 14),
]
RATES = {item[0]: item[6] for item in ITEMS}

BOMS = {
	"SA-WHEEL-F28": {"RIM-28-DW": 1, "SPK-264": 1, "HUB-F-QR": 1, "TYR-28-40": 1, "TUB-28-SV": 1},
	"SA-WHEEL-R28": {"RIM-28-DW": 1, "SPK-264": 1, "HUB-R-7": 1, "TYR-28-40": 1, "TUB-28-SV": 1},
	"SA-DRIVE-7": {"CHN-7": 1, "CAS-7-1428": 1, "DER-R-7": 1, "CRK-170": 1},
	"SA-DRIVE-11": {"CHN-11": 1, "CAS-11-1142": 1, "DER-R-11": 1, "CRK-170": 1},
	"SA-BRAKE-D": {"BRK-CAL": 2, "BRK-ROT-160": 2, "BRK-LEV": 1},
	"SA-EDRIVE-500": {"MOT-250": 1, "BAT-500": 1, "CTL-DSP": 1},
	"SR-CITY-7": {
		"FR-CITY-M": 1,
		"SA-WHEEL-F28": 1,
		"SA-WHEEL-R28": 1,
		"SA-DRIVE-7": 1,
		"SAD-COMF": 1,
		"HBR-680": 1,
		"PED-PLAT": 1,
		"LGT-SET": 1,
	},
	"SR-GRAVEL-11": {
		"FR-GRAVEL-M": 1,
		"SA-WHEEL-F28": 1,
		"SA-WHEEL-R28": 1,
		"SA-DRIVE-11": 1,
		"SA-BRAKE-D": 1,
		"SAD-COMF": 1,
		"HBR-680": 1,
		"PED-PLAT": 1,
	},
	"SR-ECOM-500": {
		"FR-ECOM-M": 1,
		"SA-WHEEL-F28": 1,
		"SA-WHEEL-R28": 1,
		"SA-DRIVE-7": 1,
		"SA-BRAKE-D": 1,
		"SA-EDRIVE-500": 1,
		"SAD-COMF": 1,
		"HBR-680": 1,
		"PED-PLAT": 1,
		"LGT-SET": 1,
	},
}

# supplier, {item: qty}, due in days, placed days ago
PURCHASE_ORDERS = [
	(FORMOSA, {"FR-CITY-M": 20, "FR-GRAVEL-M": 10}, 12, 25),
	(FORMOSA, {"FR-ECOM-M": 6}, 30, 20),
	(ALPEN, {"HUB-R-7": 40, "DER-R-11": 10, "CAS-11-1142": 10}, -4, 30),
	(RHEIN, {"BRK-CAL": 40, "BRK-LEV": 20}, 9, 12),
	(NORDSEE, {"TYR-28-40": 100, "LGT-SET": 25}, 5, 3),
	(VOLTA, {"BAT-500": 10, "MOT-250": 10}, 38, 28),
	(RHEIN, {"RIM-28-DW": 80}, 17, 2),
]

# customer, {item: qty}, due in days
SALES_ORDERS = [
	(CUSTOMERS[0], {"SR-CITY-7": 8, "SR-GRAVEL-11": 2}, 6),
	(CUSTOMERS[1], {"SR-ECOM-500": 4}, 13),
	(CUSTOMERS[2], {"SR-CITY-7": 5, "SR-ECOM-500": 2}, 20),
	(CUSTOMERS[1], {"SR-GRAVEL-11": 6}, 27),
]

WEEKLY_FORECAST = {
	"SR-CITY-7": 9,
	"SR-GRAVEL-11": 5,
	"SR-ECOM-500": 3,
	"TYR-28-40": 12,
	"TUB-28-SV": 25,
	"CHN-7": 6,
	"BRK-ROT-160": 4,
}
FORECAST_WEEKS = 14


class DemoData:
	"""A bike refurbisher with multi-level BOMs, stock, open orders and forecasts."""

	def __init__(self):
		self.company = frappe.defaults.get_global_default("company") or frappe.db.get_value("Company", {})
		self.currency = frappe.db.get_value("Company", self.company, "default_currency")
		self.stores = self.get_warehouse("Stores")
		self.finished_goods = self.get_warehouse("Finished Goods")
		self.day = getdate(today())

	def get_warehouse(self, warehouse_name: str) -> str:
		filters = {"company": self.company, "is_group": 0}
		return frappe.db.get_value(
			"Warehouse", {**filters, "warehouse_name": warehouse_name}
		) or frappe.db.get_value("Warehouse", filters)

	def get_item_warehouse(self, item_group: str) -> str:
		return self.finished_goods if item_group == "Bikes" else self.stores

	@property
	def is_seeded(self) -> bool:
		return bool(frappe.db.exists("Item", ITEMS[0][0]))

	def create(self):
		self.create_masters()
		self.create_items()
		self.create_boms()
		self.create_opening_stock()
		self.create_purchase_orders()
		self.create_sales_orders()
		self.create_forecasts()

	def create_masters(self):
		supplier_group = frappe.db.get_value("Supplier Group", {"is_group": 0})
		customer_group = frappe.db.get_value("Customer Group", {"is_group": 0})
		territory = frappe.db.get_value("Territory", {"is_group": 0})
		for item_group in ITEM_GROUPS:
			insert_if_missing("Item Group", item_group_name=item_group, parent_item_group="All Item Groups")
		for supplier in SUPPLIERS:
			insert_if_missing("Supplier", supplier_name=supplier, supplier_group=supplier_group)
		for customer in CUSTOMERS:
			insert_if_missing(
				"Customer", customer_name=customer, customer_group=customer_group, territory=territory
			)

	def create_items(self):
		price_list = frappe.db.get_single_value("Buying Settings", "buying_price_list") or "Standard Buying"
		for code, name, group, lead_time, safety_stock, min_order_qty, rate, supplier, _stock in ITEMS:
			item_default = {"company": self.company, "default_warehouse": self.get_item_warehouse(group)}
			if supplier:
				item_default["default_supplier"] = supplier
			frappe.get_doc(
				doctype="Item",
				item_code=code,
				item_name=name,
				description=name,
				item_group=group,
				stock_uom="Nos",
				is_stock_item=1,
				valuation_rate=rate,
				lead_time_days=lead_time,
				safety_stock=safety_stock,
				min_order_qty=min_order_qty,
				item_defaults=[item_default],
			).insert()
			if supplier:
				frappe.get_doc(
					doctype="Item Price",
					item_code=code,
					price_list=price_list,
					price_list_rate=rate,
					supplier=supplier,
				).insert()

	def create_boms(self):
		for item_code, materials in BOMS.items():
			rows = [
				{"item_code": code, "qty": qty, "uom": "Nos", "stock_uom": "Nos", "rate": RATES[code]}
				for code, qty in materials.items()
			]
			frappe.get_doc(
				doctype="BOM",
				item=item_code,
				is_default=1,
				is_active=1,
				quantity=1,
				currency=self.currency,
				company=self.company,
				with_operations=0,
				items=rows,
			).insert().submit()

	def create_opening_stock(self):
		from erpnext.stock.doctype.stock_entry.stock_entry_utils import make_stock_entry

		for code, _name, group, _lead_time, _safety_stock, _min_order_qty, rate, _supplier, stock in ITEMS:
			if stock:
				make_stock_entry(
					item_code=code,
					qty=stock,
					to_warehouse=self.get_item_warehouse(group),
					rate=rate,
					company=self.company,
					purpose="Material Receipt",
				)

	def create_purchase_orders(self):
		for supplier, lines, due_in, placed_ago in PURCHASE_ORDERS:
			due = add_days(self.day, due_in)
			purchase_order = frappe.get_doc(
				doctype="Purchase Order",
				company=self.company,
				supplier=supplier,
				currency=self.currency,
				transaction_date=add_days(self.day, -placed_ago),
				schedule_date=due,
				items=[
					{
						"item_code": code,
						"qty": qty,
						"rate": RATES[code],
						"warehouse": self.stores,
						"schedule_date": due,
					}
					for code, qty in lines.items()
				],
			)
			# Demo quantities are deliberately below some minimum order quantities.
			purchase_order.validate_minimum_order_qty = lambda **kwargs: None
			purchase_order.insert().submit()

	def create_sales_orders(self):
		for customer, lines, due_in in SALES_ORDERS:
			due = add_days(self.day, due_in)
			frappe.get_doc(
				doctype="Sales Order",
				company=self.company,
				customer=customer,
				currency=self.currency,
				transaction_date=self.day,
				delivery_date=due,
				items=[
					{
						"item_code": code,
						"qty": qty,
						"rate": round(RATES[code] * 1.6),
						"warehouse": self.finished_goods,
						"delivery_date": due,
					}
					for code, qty in lines.items()
				],
			).insert().submit()

	def create_forecasts(self):
		randomiser = random.Random(7)
		monday = self.day - timedelta(days=self.day.weekday())
		for week in range(FORECAST_WEEKS):
			for code, base in WEEKLY_FORECAST.items():
				ramp_up = 1 + 0.06 * week
				frappe.get_doc(
					doctype="MRP Forecast",
					item_code=code,
					forecast_date=add_days(monday, 7 * week + 2),
					forecast_quantity=max(0, round(base * (ramp_up + randomiser.uniform(-0.25, 0.25)))),
				).insert()


def insert_if_missing(doctype: str, **fields):
	if not frappe.db.exists(doctype, fields):
		frappe.get_doc(doctype=doctype, **fields).insert()


def seed():
	"""Create the demo data once, then run MRP so the workbench has a plan to show."""
	demo_data = DemoData()
	if not demo_data.is_seeded:
		demo_data.create()
	run_mrp_like_the_scheduler()


def run_mrp_like_the_scheduler():
	"""Run MRP in this process and log it as a scheduled job, which is where the workbench reads the last run."""
	scheduled_job = frappe.get_doc("Scheduled Job Type", get_mrp_run_job_type())
	scheduled_job.scheduler_log = None
	scheduled_job.log_status("Start")
	mrp_run(enqueue=False)
	scheduled_job.log_status("Complete")
	frappe.db.commit()
