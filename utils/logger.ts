export class Logger {
  /**
   * Logs a message when a test starts.
   */
  static testStarted(testName: string): void {
    console.log(`[Test Started]: ${testName}`);
  }

  /**
   * Logs a message on successful login.
   */
  static loginSuccessful(portal: 'standard' | 'nursery', username: string): void {
    console.log(`[Login Successful]: Authenticated in ${portal} portal for user: ${username}`);
  }

  /**
   * Logs a message on verification of a validation error/state.
   */
  static validationVerified(description: string): void {
    console.log(`[Validation Verified]: ${description}`);
  }

  /**
   * Logs a message on successful redirect.
   */
  static userRedirected(destination: string): void {
    console.log(`[User Redirected Successfully]: Navigated to ${destination}`);
  }

  /**
   * Logs a message on verifying an error message.
   */
  static errorMessageVerified(expected: string, actual: string): void {
    console.log(`[Error Message Verified]: Expected error "${expected}", got "${actual}"`);
  }

  /**
   * Logs a message on successful logout.
   */
  static logoutSuccessful(): void {
    console.log(`[Logout Successful]: Cleared active session, cookies, and local storage.`);
  }

  /**
   * Logs informational messages.
   */
  static info(message: string): void {
    console.log(`[INFO]: ${message}`);
  }

  /**
   * Logs warning messages.
   */
  static warn(message: string): void {
    console.warn(`[WARNING]: ${message}`);
  }

  /**
   * Logs error messages.
   */
  static error(message: string, error?: any): void {
    console.error(`[ERROR]: ${message}`, error || '');
  }
}
