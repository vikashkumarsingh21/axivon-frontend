import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeHtml } from "../src/lib/sanitize";
import { resolveAccountRole } from "../src/lib/auth/roles";
import { resolvePortalTargetUrl } from "../src/lib/portal-routing";

test("article markup retains allowed structure and local links", () => {
  assert.equal(sanitizeHtml('<p data-note="draft">A &amp; B <a href="/article">read</a></p>'),
    '<p>A &amp; B <a href="/article">read</a></p>');
  assert.equal(sanitizeHtml('<p><strong>bold'), '<p><strong>bold</strong></p>');
  assert.equal(sanitizeHtml('<a href="ftp://example.org">file</a><img src="//example.org/photo">'),
    '<a>file</a><img>');
  assert.equal(sanitizeHtml('<svg><title>drawing</title></svg><p>caption</p>'), '<p>caption</p>');
});

test("workforce logins use canonical origins and conflicting memberships fail closed", () => {
  assert.equal(resolvePortalTargetUrl("INTERN", "https://www.axivontech.in/login"), "https://intern.axivontech.in/intern/dashboard");
  assert.equal(resolvePortalTargetUrl("EMPLOYEE", "https://axivontech.in/login"), "https://employee.axivontech.in/employee/dashboard");
  assert.equal(resolveAccountRole(["USER", "INTERN"]), "INTERN");
  assert.throws(() => resolveAccountRole(["EMPLOYEE", "INTERN"]));
});
