from urllib.parse import quote

import frappe
from frappe import _
from frappe.utils.telemetry import capture

no_cache = 1


def get_context(context):
	redirect_guest_to_login()
	csrf_token = frappe.sessions.get_csrf_token()
	frappe.db.commit()  # nosemgrep
	context.csrf_token = csrf_token
	context.boot = get_boot()
	return context


def redirect_guest_to_login():
	"""Send a guest to the login page, which returns to the requested page after login."""
	if frappe.session.user != "Guest":
		return
	requested_path = frappe.request.full_path.rstrip("?")
	frappe.local.flags.redirect_location = f"/login?redirect-to={quote(requested_path, safe='')}"
	raise frappe.Redirect


def get_boot():
	return {
		"sysdefaults": frappe.defaults.get_defaults(),
	}


@frappe.whitelist(methods=["POST"], allow_guest=True)  # nosemgrep
def get_context_for_dev():
	if not frappe.conf.developer_mode:
		frappe.throw(_("This method is only meant for developer mode"))
	return get_boot()
