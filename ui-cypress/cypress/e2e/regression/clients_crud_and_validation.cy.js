import clientsPage from '../../pages/ClientsPage';
import { repeatCharToLength } from '../../support/helpers/clientForm.helper';

// UI regression, part 2: Clients CRUD, validation and error handling (R-03, R-04).
// EP for CRUD and email, BVA on name (0/255/256), error guessing (Escape, 500), BUG-01 guard.
describe('Regression - Clients CRM CRUD, Boundaries & Fault Tolerance', () => {
  before(() => {
    cy.request('/').its('status').should('eq', 200);
  });

  beforeEach(() => {
    cy.loginBySession();
  });

  afterEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  it('UI-RG-07 [EP][Positive] completes Create -> Search -> Edit -> Delete lifecycle for a Client', () => {
    // Arrange: unique client from the factory, spy on the CRUD calls
    cy.intercept('POST', '/api/v1/quoting/contacts/').as('createContact');
    cy.intercept('PATCH', '/api/v1/quoting/contacts/*/').as('updateContact');
    cy.intercept('DELETE', '/api/v1/quoting/contacts/*/').as('deleteContact');

    clientsPage.visit();
    clientsPage.elements.searchInput().as('searchBox');

    cy.createClientEntity().then((client) => {
      const updatedPhone = '+529997778899';

      // Act 1: create
      clientsPage.openCreateDrawer();
      clientsPage.fillClientForm(client);
      clientsPage.submitClientForm();

      // Assert 1: 201 and saved
      cy.wait('@createContact').then(({ response }) => {
        expect(response.statusCode).to.eq(201);
        expect(response.body.name).to.eq(client.name);
      });

      // Act 2: search
      cy.get('@searchBox').clear().type(client.name);
      clientsPage.elements.rows().should('have.length', 1);
      clientsPage.rowByName(client.name).should('be.visible').and('contain.text', client.email);

      // Act 3: edit phone and notes
      clientsPage.clickEditOnRow(client.name);
      clientsPage.elements.drawerTitle().should('have.text', 'Editar cliente');
      clientsPage.fillClientForm({
        name: client.name,
        email: client.email,
        phone: updatedPhone,
        notes: 'Actualizado en regresión UI-RG-07',
      });
      clientsPage.submitClientForm();

      // Assert 3: 200 and new phone in the row
      cy.wait('@updateContact').its('response.statusCode').should('eq', 200);
      clientsPage.rowByName(client.name).should('contain.text', updatedPhone);

      // Act 4: delete
      clientsPage.clickDeleteOnRow(client.name);
      clientsPage.elements.confirmDialog().should('be.visible');
      clientsPage.elements.confirmDialogTitle().should('have.text', 'Eliminar cliente');
      clientsPage.confirmDialogAction();

      // Assert 4: 204 and the search is empty
      cy.wait('@deleteContact').its('response.statusCode').should('eq', 204);
      clientsPage.elements
        .emptyState()
        .should('be.visible')
        .and('contain.text', 'Ningún cliente coincide con tu búsqueda.');
    });
  });

  it('UI-RG-08 [BVA][Negative] rejects client creation when required name is empty (0 chars, min-1)', () => {
    // Arrange
    cy.intercept('POST', '/api/v1/quoting/contacts/').as('createBlankName');
    clientsPage.visit();

    // Act
    clientsPage.openCreateDrawer();
    clientsPage.fillClientForm({ name: '', email: '', phone: '+529991112233', notes: 'BVA min-1' });
    clientsPage.submitClientForm();

    // Assert
    cy.wait('@createBlankName').its('response.statusCode').should('eq', 400);
    clientsPage.elements.nameFieldError().should('be.visible').and('not.be.empty');
    clientsPage.elements
      .saveErrorAlert()
      .should('be.visible')
      .and('contain.text', 'No pudimos guardar el cliente.');
    clientsPage.elements.drawerDialog().should('be.visible');
  });

  it('UI-RG-09 [BVA][Edge] rejects 256-char client name (max+1) and accepts 255-char name (max)', () => {
    // Arrange: Contact.name max_length = 255 in Django model
    const prefix = `BVA255-${Date.now().toString().slice(-5)}-`;
    const overMaxName = repeatCharToLength(prefix, 256, 'A');
    const exactMaxName = repeatCharToLength(prefix, 255, 'B');

    cy.intercept('POST', '/api/v1/quoting/contacts/').as('postBoundaryName');
    cy.intercept('DELETE', '/api/v1/quoting/contacts/*/').as('cleanupBoundaryClient');
    clientsPage.visit();

    // Act 1: 256 chars (max+1)
    clientsPage.openCreateDrawer();
    clientsPage.fillClientForm({ name: overMaxName, email: '', phone: '', notes: 'BVA max+1 = 256' });
    clientsPage.submitClientForm();

    // Assert 1: 400
    cy.wait('@postBoundaryName').its('response.statusCode').should('eq', 400);
    clientsPage.elements.nameFieldError().should('be.visible');

    // Act 2: 255 chars (max)
    clientsPage.fillClientForm({ name: exactMaxName, email: '', phone: '', notes: 'BVA max = 255' });
    clientsPage.submitClientForm();

    // Assert 2: 201 and 255 chars saved
    cy.wait('@postBoundaryName').then(({ response }) => {
      expect(response.statusCode).to.eq(201);
      expect(response.body.name).to.have.length(255);
    });
    clientsPage.searchByTerm(prefix);
    clientsPage.elements.rows().should('have.length', 1);

    // clean up the record
    clientsPage.clickDeleteOnRow(exactMaxName);
    clientsPage.confirmDialogAction();
    cy.wait('@cleanupBoundaryClient').its('response.statusCode').should('eq', 204);
  });

  it('UI-RG-10 [EP][Negative] rejects domain-less email loaded asynchronously via cy.fixture', () => {
    // Arrange: async fixture with cy.fixture()
    cy.intercept('POST', '/api/v1/quoting/contacts/').as('postInvalidEmail');
    clientsPage.visit();

    cy.fixture('clients').then(({ invalidEmailClient }) => {
      // Act
      clientsPage.openCreateDrawer();
      clientsPage.fillClientForm({ ...invalidEmailClient, createAccess: false });
      clientsPage.submitClientForm();

      // Assert
      cy.wait('@postInvalidEmail').its('response.statusCode').should('eq', 400);
      clientsPage.elements.emailFieldError().should('be.visible').and('not.be.empty');
      clientsPage.elements.saveErrorAlert().should('be.visible');
    });
  });

  it('UI-RG-11 [Error Guessing][Edge] prompts discard confirmation on Escape and preserves special characters on cancel', () => {
    // Arrange
    clientsPage.visit();

    cy.fixture('clients').then(({ specialCharsClient }) => {
      // Act 1: type accents, ñ and symbols, then Escape
      clientsPage.openCreateDrawer();
      clientsPage.fillClientForm(specialCharsClient);
      clientsPage.elements.nameInput().type('{esc}');

      // Assert 1: discard dialog shows; cancel keeps the text
      clientsPage.elements.confirmDialog().should('be.visible');
      clientsPage.elements.confirmDialogTitle().should('have.text', '¿Descartar cambios?');
      clientsPage.cancelDialogAction();
      clientsPage.elements.nameInput().should('have.value', specialCharsClient.name);
      clientsPage.elements.notesInput().should('have.value', specialCharsClient.notes);

      // Act 2: Escape again and confirm
      clientsPage.elements.nameInput().type('{esc}');
      clientsPage.confirmDialogAction();

      // Assert 2: drawer closes, nothing saved
      clientsPage.elements.drawerDialog().should('not.exist');
    });
  });

  it('UI-RG-12 [Error Guessing][Negative] displays friendly LoadError banner on HTTP 500 and recovers on Retry', () => {
    // Arrange: first 2 calls return 500 (React Query retries once), then the real API
    let callCount = 0;
    cy.intercept('GET', /\/api\/v1\/quoting\/contacts\/(\?.*)?$/, (req) => {
      callCount += 1;
      if (callCount <= 2) {
        req.reply({
          statusCode: 500,
          body: { detail: 'Simulated database outage' },
        });
      } else {
        req.continue();
      }
    }).as('contactsWithTransient500');

    // Act 1: open Clients while the API fails
    clientsPage.visit();
    cy.wait('@contactsWithTransient500');
    cy.wait('@contactsWithTransient500');

    // Assert 1: error banner with a retry button
    clientsPage.elements.loadErrorBanner().should('be.visible');
    clientsPage.elements
      .loadErrorMessage()
      .should('contain.text', 'No pudimos cargar tus clientes. Revisa tu conexión e intenta de nuevo.');

    // Act 2: click Reintentar
    clientsPage.elements.loadErrorRetryButton().should('be.visible').and('be.enabled').click();

    // Assert 2: 200 and the table renders
    cy.wait('@contactsWithTransient500').its('response.statusCode').should('eq', 200);
    clientsPage.elements.table().should('be.visible');
    clientsPage.elements.loadErrorBanner().should('not.exist');
  });

  it('UI-RG-13 [State Transition][Edge] renders empty state and locks email for portal-invited client (Exploratory BUG-01)', () => {
    // Part A: empty list (Selection: none) shows the empty state
    cy.intercept('GET', /\/api\/v1\/quoting\/contacts\/(\?.*)?$/, { fixture: 'contacts_empty.json' }).as('emptyContacts');
    clientsPage.visit();
    cy.wait('@emptyContacts');
    clientsPage.elements
      .emptyState()
      .should('be.visible')
      .and('contain.text', 'Aún no tienes clientes');

    // Part B: BUG-01 from S-03, the invited client's email is read-only
    cy.fixture('clients').then(({ invitedLockedClient }) => {
      cy.intercept('GET', /\/api\/v1\/quoting\/contacts\/(\?.*)?$/, {
        statusCode: 200,
        body: {
          count: 1,
          next: null,
          previous: null,
          results: [invitedLockedClient],
        },
      }).as('invitedContacts');

      clientsPage.visit();
      cy.wait('@invitedContacts');
      clientsPage.clickEditOnRow(invitedLockedClient.name);

      clientsPage.elements
        .emailInput()
        .should('be.visible')
        .and('have.value', invitedLockedClient.email)
        .and('have.attr', 'readonly');
      clientsPage.elements.emailLockedNotice().should('be.visible');
      cy.getByTest('client-cancel-button').click();
    });
  });
});
