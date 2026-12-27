import { z } from "zod";

export const emailSchema: z.ZodType<string> = z.string().email();

export const passwordSchema: z.ZodType<string> = z.string().min(8).max(72);

export const fullNameSchema: z.ZodType<string> = z.string().min(2).max(100);

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeFullName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function parseOptIn(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (value === true) return true;
  if (value === false) return false;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true") return true;
    if (normalized === "false") return false;
  }
  return false;
}

export const loginFormSchema: z.ZodType<{
  email: string;
  intent: "password" | "magic-link" | "resend-verification";
  group: "general" | "mentee";
  password?: string;
  next?: string;
}> = z
  .object({
    email: emailSchema,
    intent: z.enum(["password", "magic-link", "resend-verification"]),
    group: z.enum(["general", "mentee"]),
    password: passwordSchema.optional(),
    next: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.intent === "password" && !value.password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: "Password is required for the password intent",
      });
    }
  });

export const registerFormSchema: z.ZodType<{
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  marketingOptIn?: boolean;
  group: "general" | "mentee";
}> = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: passwordSchema,
    fullName: fullNameSchema,
    marketingOptIn: z.boolean().optional(),
    group: z.enum(["general", "mentee"]),
  })
  .superRefine((value, ctx) => {
    if (value.password !== value.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }
  });
