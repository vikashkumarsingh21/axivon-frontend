import test from "node:test";
import assert from "node:assert/strict";
import {
  isS1ProfilePending,
  isS2FeeLocked,
  resolveOnboardingLandingPath,
  resolvePortalTargetUrl,
} from "../src/lib/portal-routing";

test("Phase 3: S2_FEE_LOCKED -> S3_ACTIVE_UNLOCKED landing path and isolation", () => {
  const s2State = {
    mustChangePassword: false,
    profileComplete: true,
    onboardingState: "S2_FEE_LOCKED",
  };
  assert.equal(isS1ProfilePending(s2State), false);
  assert.equal(isS2FeeLocked(s2State), true);
  assert.equal(resolveOnboardingLandingPath("INTERN", s2State), "/intern/profile");
  assert.equal(
    resolvePortalTargetUrl("INTERN", "https://employee.axivontech.in/login", s2State),
    "https://intern.axivontech.in/intern/profile"
  );

  const s3State = {
    mustChangePassword: false,
    profileComplete: true,
    onboardingState: "S3_ACTIVE_UNLOCKED",
  };
  assert.equal(isS1ProfilePending(s3State), false);
  assert.equal(isS2FeeLocked(s3State), false);
  assert.equal(resolveOnboardingLandingPath("INTERN", s3State), "/intern/dashboard");
  assert.equal(
    resolvePortalTargetUrl("INTERN", "https://intern.axivontech.in/login", s3State),
    "https://intern.axivontech.in/intern/dashboard"
  );
});
