import assert from "node:assert/strict"
import test from "node:test"

import { flagEmoji, formatDate } from "../src/lib/format.ts"
import { cn } from "../src/lib/utils.ts"

test("formatDate formats using the UTC calendar date", () => {
  const formatted = formatDate("2025-10-12T23:00:00-03:00")
  assert.match(formatted, /13/)
  assert.match(formatted, /2025/)
})

test("flagEmoji accepts lowercase ISO country codes", () => {
  assert.equal(flagEmoji("fr"), "🇫🇷")
})

test("cn merges conflicting Tailwind utilities", () => {
  assert.equal(cn("p-2", "p-4"), "p-4")
})
