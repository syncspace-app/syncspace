import { describe, expect, it } from "vitest";
import { registerSchema, signInSchema } from "./schemas";

describe("signInSchema", () => {
  it("accepts valid credentials and trims the email", () => {
    expect(
      signInSchema.parse({
        email: " you@example.com ",
        password: "password123",
      }),
    ).toEqual({ email: "you@example.com", password: "password123" });
  });

  it.each([
    {
      email: "",
      password: "password123",
      field: "email",
      message: "Enter your email address.",
    },
    {
      email: "name@",
      password: "password123",
      field: "email",
      message: "Enter a valid email address.",
    },
    {
      email: "you@example.com",
      password: "short",
      field: "password",
      message: "Use at least 8 characters.",
    },
  ])(
    "rejects $email / $password with a $field error",
    ({ email, password, field, message }) => {
      const result = signInSchema.safeParse({ email, password });

      expect(result.success).toBe(false);

      if (!result.success) {
        const issue = result.error.issues.find(
          (candidate) => candidate.path[0] === field,
        );
        expect(issue?.message).toBe(message);
      }
    },
  );
});

describe("registerSchema", () => {
  it("accepts a valid registration", () => {
    expect(
      registerSchema.parse({
        name: "Ada Lovelace",
        email: "ada@example.com",
        password: "password123",
      }),
    ).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "password123",
    });
  });

  it.each([
    {
      name: " ",
      field: "name",
      message: "Enter your name.",
    },
    {
      name: "Ada Lovelace",
      email: "",
      field: "email",
      message: "Enter your email address.",
    },
    {
      name: "Ada Lovelace",
      password: "short",
      field: "password",
      message: "Use at least 8 characters.",
    },
  ])(
    "rejects invalid registration input with a $field error",
    ({ field, message, ...values }) => {
      const baseValues = {
        name: "",
        email: "ada@example.com",
        password: "password123",
      };
      const result = registerSchema.safeParse({ ...baseValues, ...values });

      expect(result.success).toBe(false);

      if (!result.success) {
        const issue = result.error.issues.find(
          (candidate) => candidate.path[0] === field,
        );
        expect(issue?.message).toBe(message);
      }
    },
  );
});
