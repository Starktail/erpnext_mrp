import frappe
from frappe.desk.page.setup_wizard.setup_wizard import disable_future_access


def complete_setup_wizard():
	"""Mark the setup wizard done on a test site so Desk opens for UI tests.

	ERPNext v16 test data creates the master records but never completes the wizard.
	"""
	frappe.db.set_value("Installed Application", {"has_setup_wizard": 1}, "is_setup_complete", 1)
	disable_future_access()
