import { z } from "zod";

export type AuthIntent = "password" | "magic-link" | "resend-verification";

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeFullName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export const emailSchema: z.ZodType<string> = z.preprocess(
  (value) => (typeof value === "string" ? normalizeEmail(value) : value),
  z.string().email(),
);

export const passwordSchema: z.ZodType<string> = z.string().min(8).max(72);

export const fullNameSchema: z.ZodType<string> = z.preprocess(
  (value) => (typeof value === "string" ? normalizeFullName(value) : value),
  z.string().min(2).max(100),
);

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
  intent: AuthIntent;
  group: "general" | "mentee";
  password?: string;
  next?: string;
}> = z
  .object({
    email: emailSchema,
    intent: z.enum(["password", "magic-link", "resend-verification"]),
    group: z.enum(["general", "mentee"]),
    password: z.string().optional(),
    next: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.intent === "password") {
      if (!value.password) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["password"],
          message: "Enter your password.",
        });
        return;
      }
      if (!passwordSchema.safeParse(value.password).success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["password"],
          message: "Password must be 8 to 72 characters.",
        });
      }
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

export const passwordUpdateFormSchema: z.ZodType<{
  password: string;
  confirmPassword: string;
  group: "general" | "mentee";
}> = z
  .object({
    password: passwordSchema,
    confirmPassword: passwordSchema,
    group: z.enum(["general", "mentee"]),
  })
  .superRefine((value, ctx) => {
    if (value.password !== value.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      });
    }
  });

export const forgotPasswordFormSchema: z.ZodType<{
  email: string;
  group: "general" | "mentee";
}> = z.object({
  email: emailSchema,
  group: z.enum(["general", "mentee"]),
});
