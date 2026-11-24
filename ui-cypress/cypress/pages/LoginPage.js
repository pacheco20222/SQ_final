/**
 * Page Object: LoginPage
 *
 * Selector Strategy (Brief 4.F & Course UI Unit):
 *   1. [data-test="..."] attributes added on the 'ordinario' branch of heliofi_frontend (preferred).
 *   2. Semantic #id attributes (#email, #password) when verifying label-input linkage.
 *   3. Scoped queries with .within() inside [data-test="login-form"] so selectors never leak across components.
 *   4. Zero layout-dependent, nth-child, or Tailwind utility-class selectors.
 */
class LoginPage {
  elements = {
    form: () => cy.get('[data-test="login-form"]'),
    emailInput: () => cy.get('[data-test="login-email"]'),
    passwordInput: () => cy.get('[data-test="login-password"]'),
    submitButton: () => cy.get('[data-test="login-submit"]'),
    errorMessage: () => cy.get('[data-test="login-error"]'),
    forgotPasswordLink: () => cy.get('[data-test="forgot-password-link"]'),
  };

  visit() {
    cy.visit('/login');
  }

  /**
   * Performs the UI login interaction inside the scoped form.
   * Masks password in Cypress runner logs ({ log: false }) to prevent credential exposure.
   */
  login(email, password) {
    this.elements.form().within(() => {
      this.elements.emailInput().clear();
      if (email) {
        this.elements.emailInput().type(email);
      }
      this.elements.passwordInput().clear();
      if (password) {
        this.elements.passwordInput().type(password, { log: false });
      }
      this.elements.submitButton().click();
    });
  }
}

export default new LoginPage();
