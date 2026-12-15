import assert from "node:assert/strict";
import { test } from "node:test";
import { dashboardPath, initials, money, shortDate } from "@/lib/format";
import { areas, shorten, type ShopPreview } from "@/lib/preview";
import { orderSchema, signUpSchema } from "@/lib/validation";

const user = { name: "Nora James", email: "nora@test.dev", password: "Pizza1", role: "customer" };

test("password needs 6 characters, an uppercase and a lowercase letter", () => {
  assert.ok(signUpSchema.safeParse(user).success);
  for (const password of ["Piz1", "pizza1", "PIZZA1"]) {
    assert.equal(signUpSchema.safeParse({ ...user, password }).success, false, password);
  }
});

test("nobody can pick admin on sign up", () => {
  assert.ok(signUpSchema.safeParse({ ...user, role: "vendor" }).success);
  assert.equal(signUpSchema.safeParse({ ...user, role: "admin" }).success, false);
});

test("an order needs a date and a real address", () => {
  assert.ok(orderSchema.safeParse({ deliveryDate: "2099-01-01", deliveryAddress: "12 Test Street" }).success);
  assert.equal(orderSchema.safeParse({ deliveryDate: "", deliveryAddress: "12 Test Street" }).success, false);
  assert.equal(orderSchema.safeParse({ deliveryDate: "2099-01-01", deliveryAddress: "here" }).success, false);
});

test("formatting copes with missing values", () => {
  assert.equal(money(12.5), "$12.50");
  assert.equal(money(Number.NaN), "$0.00");
  assert.equal(shortDate(null), "-");
  assert.equal(shortDate("not a date"), "-");
  assert.equal(initials("Bella Napoli Pizza"), "BN");
  assert.equal(dashboardPath("vendor"), "/dashboard/vendor");
  assert.equal(dashboardPath(undefined), "/dashboard/customer");
});

test("preview text is cut at a word and areas are listed once", () => {
  assert.equal(shorten("Tomato and  basil"), "Tomato and basil");
  assert.equal(shorten("Tomato mozzarella basil", 14), "Tomato...");
  assert.equal(areas({ locations: ["Soho, London", "Soho, New York", "Queens, New York"] } as ShopPreview), "Soho, Queens");
});
