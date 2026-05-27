export const LoginLocators = {
  // Selectors for Standard POS Login Portal
  standard: {
    usernameInput: '#username',
    passwordInput: '#password',
    submitButton: 'button[type="submit"]',
    errorMessage: 'p.error-message',
    logo: 'a[href="/"] img',
    companyLabel: 'label[htmlfor="username"]', // standard login has custom border class
    forgotPasswordLink: 'a[href*="forgot-password"]',
    rememberMeCheckbox: '#remember',
    visibilityOnIcon: 'svg[data-testid="VisibilityIcon"]',
    visibilityOffIcon: 'svg[data-testid="VisibilityOffIcon"]',
  },

  // Selectors for Nursery POS Login Portal
  nursery: {
    usernameInput: '#username',
    passwordInput: '#password',
    submitButton: 'form.login-form button[type="submit"]',
    logo: 'a[href="/"] img',
    title: 'h2.login-title',
    rememberMeCheckbox: '#remember',
    forgotPasswordLink: 'a[href*="forgot-password"]',
    passwordToggleIcon: 'span.absolute.inset-y-0.right-0.pr-3',
    visibilityOnIcon: 'svg[data-testid="VisibilityIcon"]',
    visibilityOffIcon: 'svg[data-testid="VisibilityOffIcon"]',
    
    // Parent-relative error selectors to avoid overlap (since both use the same span style)
    usernameError: '.form-group:has(#username) span.text-red-500',
    passwordError: '.form-group:has(#password) span.text-red-500',

    // Antd global toast elements
    toastNotification: '.ant-notification-notice',
    toastMessage: '.ant-notification-notice-message',
    toastDescription: '.ant-notification-notice-description',
  }
};
export type LoginLocatorsType = typeof LoginLocators;
