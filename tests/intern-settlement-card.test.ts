import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { InternProfile } from "../src/lib/intern-api";

// Node has no CSS-module loader. Only the class names are irrelevant to this render test.
require.extensions[".css"] = module => { module.exports = {}; };
const { InternSettlementCard } = require("../src/components/intern/InternSettlementCard");
const paid: InternProfile = {
  userId:"fixture", user:{name:"Intern",email:"intern@example.test",status:"ACTIVE"},
  track:"Engineering",startsAt:"",endsAt:"",headline:"",bio:"",
  onboardingState:"S3_ACTIVE_UNLOCKED",paid:true,paidAt:"2026-03-01T20:00:00Z",onboardingFeePaymentId:"pay_fixture",
};
const render = (profile: InternProfile, firstTaskId?:string) => renderToStaticMarkup(createElement(InternSettlementCard,{profile,firstTaskId}));

test("verified settlement renders its date in India, receipt and personal kickoff links",()=>{
  const html = render(paid,"own-assignment");
  for (const value of ["Congratulations!", "₹499", "2 Mar 2026", "pay_fixture", "tasks are unlocked", "/intern/project-documents",
    "/intern/tasks/own-assignment","/api/v1/intern/offer-letter?download=1"]) assert.ok(html.includes(value),value);
  assert.ok(!/Repura|Vaishali|844121|Main Highway|Registered Address/i.test(html), "must not contain physical street/office address");
  assert.match(render(paid),/Check assigned tasks/);
});

test("an exempt, locked or incomplete receipt never shows the payment congratulations",()=>{
  for (const override of [{onboardingState:"COMPLETED"},{onboardingState:"S2_FEE_LOCKED"},{paid:false},{paidAt:null},{onboardingFeePaymentId:null}]) {
    assert.equal(render({...paid,...override}),"");
  }
});
