// Page object for the login form. data-test selectors (added on the ordinario branch), then #email / #password.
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

  // log: false keeps the password out of the Cypress log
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
