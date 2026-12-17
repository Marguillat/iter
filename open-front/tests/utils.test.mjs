import assert from "node:assert/strict"
import test from "node:test"

import { cn } from "../src/lib/utils.ts"

test("cn merges conflicting Tailwind utilities", () => {
  assert.equal(cn("p-2", "p-4"), "p-4")
})

test("cn retains conditional classes", () => {
  assert.equal(
    cn("text-sm", false && "hidden", "font-medium"),
    "text-sm font-medium",
  )
})
