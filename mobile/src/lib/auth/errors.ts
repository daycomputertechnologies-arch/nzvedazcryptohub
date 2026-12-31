type ErrorLike = { code?: unknown; message?: unknown; name?: unknown };

export function authErrorText(error: unknown): string {
  if (!error || typeof error !== 'object') return '';
  const candidate = error as ErrorLike;
  const code = typeof candidate.code === 'string' ? candidate.code : '';
  const message = typeof candidate.message === 'string' ? candidate.message : '';
  return `${code} ${message}`.toLowerCase();
}

export function signInErrorMessage(error: unknown): string {
  const text = authErrorText(error);
  if (
    text.includes('email_not_confirmed') ||
    text.includes('email_not_verified') ||
    text.includes('email not confirmed')
  ) {
    return 'Verify your email before signing in. Check your inbox for the verification link.';
  }
  if (
    text.includes('invalid_credentials') ||
    text.includes('invalid login credentials') ||
    text.includes('invalid_grant')
  ) {
    return 'Invalid email or password.';
  }
  if (text.includes('too_many_requests') || text.includes('rate limit')) {
    return 'Too many attempts. Wait a moment and try again.';
  }
  return 'Could not sign in right now. Please check your connection and try again.';
}

export function signUpErrorMessage(error: unknown): string {
  const text = authErrorText(error);
  if (
    text.includes('already_registered') ||
    text.includes('already registered') ||
    text.includes('user_already_exists') ||
    text.includes('user already exists')
  ) {
    return 'Could not create an account with those details. If you already have an account, log in or reset your password.';
  }
  if (text.includes('weak_password') || text.includes('password')) {
    return 'Choose a stronger password with at least 8 characters.';
  }
  if (text.includes('too_many_requests') || text.includes('rate limit')) {
    return 'Too many attempts. Wait a moment and try again.';
  }
  return 'We could not create that account. Check your entry details, or try again shortly.';
}
