import { menteeSupabase } from '../supabase/client';
import { sendWelcomeEmailIfNeeded } from '../email/resend';

/**
 * Sign up a new user with email and password.
 * Returns the Supabase auth response (user, session, etc.).
 */
export async function signUp(email: string, password: string) {
  const { data, error } = await menteeSupabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) return { error: error.message };

  // Optionally send welcome email after sign‑up
  // We pass the email; the function returns "unavailable" if Resend key is missing.
  const emailResult = await sendWelcomeEmailIfNeeded(email);

  return { data, emailResult };
}

/**
 * Sign in an existing user with email and password.
 */
export async function signIn(email: string, password: string) {
  const { data, error } = await menteeSupabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) return { error: error.message };

  return { data };
}

/**
 * Send a password‑reset email to the supplied address.
 * The function uses the Supabase built‑in reset password flow.
 */
export async function sendPasswordResetEmail(email: string) {
  const { data, error } = await menteeSupabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/reset-confirm`,
  });

  if (error) return { error: error.message };

  // Optionally also send a Resend email (e.g., a custom template)
  // const resendResult = await sendWelcomeEmailIfNeeded(email);
  // You could merge both results if needed.

  return { data };
}

/**
 * Helper that wraps the Resend welcome‑email stub.
 * In a production deployment where RESEND_API_KEY is set, this will actually
 * send an email; otherwise it returns the status string "unavailable".
 */
export type WelcomeEmailResult = ReturnType<typeof sendWelcomeEmailIfNeeded>;
