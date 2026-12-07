import frappe
from erpnext.setup.utils import enable_all_roles_and_domains


def before_tests():
	frappe.clear_cache()
	enable_all_roles_and_domains()
	frappe.db.commit()  # nosemgrep
