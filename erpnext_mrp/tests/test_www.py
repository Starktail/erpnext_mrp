from unittest.mock import patch

import frappe
from frappe.tests import IntegrationTestCase

from erpnext_mrp.www.erpnext_mrp import redirect_guest_to_login


class TestRedirectGuestToLogin(IntegrationTestCase):
	def test_guest_is_redirected_to_login_with_return_path(self):
		frappe.set_user("Guest")
		with patch("frappe.request", frappe._dict(full_path="/erpnext_mrp/forecast?preset=a b")):
			with self.assertRaises(frappe.Redirect):
				redirect_guest_to_login()
		self.assertEqual(
			frappe.local.flags.redirect_location,
			"/login?redirect-to=%2Ferpnext_mrp%2Fforecast%3Fpreset%3Da%20b",
		)

	def test_logged_in_user_is_not_redirected(self):
		frappe.set_user("Administrator")
		frappe.local.flags.redirect_location = None
		redirect_guest_to_login()
		self.assertIsNone(frappe.local.flags.redirect_location)
