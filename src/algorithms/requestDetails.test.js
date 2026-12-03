import test from "node:test";
import assert from "node:assert/strict";
import { parseRequestDescription } from "../lib/requestDetails.js";

test("parseRequestDescription: extracts Address and Details cleanly", () => {
  const input = "Address: 14 Riverbank Rd\n\nDetails: Water reaching second floor";
  const result = parseRequestDescription(input);
  assert.equal(result.writtenAddress, "14 Riverbank Rd");
  assert.equal(result.emergencyDescription, "Water reaching second floor");
});

test("parseRequestDescription: extracts Address when no Details provided", () => {
  const input = "Address: chapra";
  const result = parseRequestDescription(input);
  assert.equal(result.writtenAddress, "chapra");
  assert.equal(result.emergencyDescription, "");
});

test("parseRequestDescription: falls back to emergencyDescription when plain text", () => {
  const input = "Stranded on roof with two children";
  const result = parseRequestDescription(input);
  assert.equal(result.writtenAddress, "");
  assert.equal(result.emergencyDescription, "Stranded on roof with two children");
});

test("parseRequestDescription: handles empty or null input gracefully", () => {
  assert.deepEqual(parseRequestDescription(""), {
    writtenAddress: "",
    emergencyDescription: "",
  });
  assert.deepEqual(parseRequestDescription(null), {
    writtenAddress: "",
    emergencyDescription: "",
  });
});
