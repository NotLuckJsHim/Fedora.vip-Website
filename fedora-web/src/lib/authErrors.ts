export function mapAuthErrorMessage(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('email provider disabled') || lower.includes('signup is disabled')) {
    return 'Email sign-up is disabled on this project. Use Discord to create your account.';
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email already exists. Try signing in.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Confirm your email first, then sign in.';
  }
  return message;
}
