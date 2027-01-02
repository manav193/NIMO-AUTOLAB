import test from "node:test";
import assert from "node:assert/strict";
import { ACTIONS } from "../packages/protocol/src/actions.js";
import { DANGEROUS_ACTIONS, validateCommand, containsArbitraryCommand } from "../packages/security/src/validate.js";
import { isExpired } from "../packages/security/src/index.js";

const baseCommand = {
  commandId: "c",
  sessionId: "s",
  machineId: "m",
  action: "OPEN_APP",
  params: { app: "AutoCAD" },
  timestamp: new Date().toISOString(),
  source: "NIMO-CORE",
  authorization: { role: "STUDENT", policyVersion: "1" },
  status: "APPROVED"
};

test("accepts allowlisted command",()=>assert.deepEqual(validateCommand(baseCommand),[]));
test("rejects unsupported action",()=>assert.ok(validateCommand({...baseCommand,action:"DELETE_FILE"}).includes("unsupported action")));
test("dangerous actions are outside allowlist",()=>assert.ok(DANGEROUS_ACTIONS.every(a=>!ACTIONS.includes(a))));
test("rejects missing identity",()=>assert.ok(validateCommand({...baseCommand,commandId:"",sessionId:"",machineId:""}).includes("missing command/session/machine identity")));
test("rejects non-core source",()=>assert.ok(validateCommand({...baseCommand,source:"PROMPT-AII"}).includes("commands must originate from NIMO-CORE")));
test("arbitrary command detection is case-insensitive and avoids benign prefix false positives",()=>{
  assert.equal(containsArbitraryCommand("PowerShell -Command whoami"),true);
  assert.equal(containsArbitraryCommand("cad && whoami"),true);
  assert.equal(containsArbitraryCommand("sheets"),false);
  assert.equal(containsArbitraryCommand("shared/lab.dwg"),false);
});
test("isExpired fails closed on invalid date strings",()=>{
  assert.equal(isExpired("not-a-date"),true);
  assert.equal(isExpired(""),true);
  assert.equal(isExpired(new Date(Date.now()+60_000).toISOString()),false);
});
