import test from "node:test";
import assert from "node:assert/strict";
import {
  canRoleAccessHostScope,
  getPortalHostScope,
  isS1ProfilePending,
  resolveOnboardingLandingPath,
  resolvePortalTargetUrl,
} from "../src/lib/portal-routing";

test("M3/M4: subdomain host scoping and role-to-portal isolation", () => {
  assert.equal(getPortalHostScope("intern.axivontech.in"), "INTERN_PORTAL");
  assert.equal(getPortalHostScope("employee.axivontech.in:443"), "EMPLOYEE_PORTAL");
  assert.equal(getPortalHostScope("axivontech.in"), "MAIN");
  assert.equal(getPortalHostScope("localhost:3000"), "MAIN");

  // Intern subdomain accepts only INTERN
  assert.equal(canRoleAccessHostScope("INTERN", "INTERN_PORTAL"), true);
  assert.equal(canRoleAccessHostScope("EMPLOYEE", "INTERN_PORTAL"), false);
  assert.equal(canRoleAccessHostScope("ADMIN", "INTERN_PORTAL"), false);
  assert.equal(canRoleAccessHostScope("BUSINESS_PARTNER", "INTERN_PORTAL"), false);

  // Employee subdomain accepts employee workforce roles and blocks INTERN / BROKER / CLIENT
  assert.equal(canRoleAccessHostScope("EMPLOYEE", "EMPLOYEE_PORTAL"), true);
  assert.equal(canRoleAccessHostScope("DEPARTMENT_MANAGER", "EMPLOYEE_PORTAL"), true);
  assert.equal(canRoleAccessHostScope("ADMIN", "EMPLOYEE_PORTAL"), true);
  assert.equal(canRoleAccessHostScope("INTERN", "EMPLOYEE_PORTAL"), false);
  assert.equal(canRoleAccessHostScope("BUSINESS_PARTNER", "EMPLOYEE_PORTAL"), false);
  assert.equal(canRoleAccessHostScope("CLIENT", "EMPLOYEE_PORTAL"), false);

  // Cross-subdomain isolation redirects foreign roles to their canonical origin + onboarding stage
  assert.equal(
    resolvePortalTargetUrl("INTERN", "https://employee.axivontech.in/login", {
      mustChangePassword: true,
      onboardingState: "S0_PROVISIONED",
    }),
    "https://intern.axivontech.in/auth/change-password"
  );
  assert.equal(
    resolvePortalTargetUrl("INTERN", "https://employee.axivontech.in/employee/dashboard", {
      mustChangePassword: false,
      onboardingState: "S1_PROFILE_PENDING",
      profileComplete: false,
    }),
    "https://intern.axivontech.in/intern/profile"
  );
  assert.equal(
    resolvePortalTargetUrl("EMPLOYEE", "https://intern.axivontech.in/intern/dashboard", {
      mustChangePassword: false,
      onboardingState: "S1_PROFILE_PENDING",
      profileComplete: false,
    }),
    "https://employee.axivontech.in/employee/onboarding"
  );
  assert.equal(
    resolvePortalTargetUrl("EMPLOYEE", "https://intern.axivontech.in/login", {
      mustChangePassword: false,
      onboardingState: "COMPLETED",
      profileComplete: true,
    }),
    "https://employee.axivontech.in/employee/dashboard"
  );
});

test("S0_PROVISIONED -> S1_PROFILE_PENDING -> COMPLETED onboarding path resolution", () => {
  assert.equal(
    resolveOnboardingLandingPath("INTERN", { mustChangePassword: true, onboardingState: "S0_PROVISIONED" }),
    "/auth/change-password"
  );
  assert.equal(
    resolveOnboardingLandingPath("EMPLOYEE", { mustChangePassword: true, onboardingState: "S0_PROVISIONED" }),
    "/auth/change-password"
  );

  assert.equal(
    isS1ProfilePending({ mustChangePassword: false, onboardingState: "S1_PROFILE_PENDING", profileComplete: false }),
    true
  );
  assert.equal(
    resolveOnboardingLandingPath("INTERN", { mustChangePassword: false, onboardingState: "S1_PROFILE_PENDING", profileComplete: false }),
    "/intern/profile"
  );
  assert.equal(
    resolveOnboardingLandingPath("EMPLOYEE", { mustChangePassword: false, onboardingState: "S1_PROFILE_PENDING", profileComplete: false }),
    "/employee/onboarding"
  );

  assert.equal(
    isS1ProfilePending({ mustChangePassword: false, onboardingState: "COMPLETED", profileComplete: true }),
    false
  );
  assert.equal(
    resolveOnboardingLandingPath("INTERN", { mustChangePassword: false, onboardingState: "COMPLETED", profileComplete: true }),
    "/intern/dashboard"
  );
  assert.equal(
    resolveOnboardingLandingPath("EMPLOYEE", { mustChangePassword: false, onboardingState: "COMPLETED", profileComplete: true }),
    "/employee/dashboard"
  );
});
