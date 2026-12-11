/**
 * Application login data, read from environment variables (.env locally, Jenkins credentials in CI).
 * No credential is hardcoded in the framework.
 */
export interface Credentials {
  username: string;
  password: string;
  /** Security verification code from the login page. Optional. */
  verificationCode?: string;
}

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing ${name} - set it in .env (see .env.example) or in the Jenkins credentials`);
  }
  return value;
}

export function getCredentials(): Credentials {
  return {
    username: requireEnv('APP_USERNAME'),
    password: requireEnv('APP_PASSWORD'),
    verificationCode: process.env.VERIFICATION_CODE?.trim() || undefined,
  };
}
