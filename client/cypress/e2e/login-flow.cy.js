// E2E: protected route redirect -> login -> authenticated navigation -> sign out.
// The API is stubbed with cy.intercept so no MongoDB/Express server is required.
describe("Login flow", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it("redirects unauthenticated users from Character Sheet to Login", () => {
    cy.visit("/character-sheet");
    cy.location("pathname").should("eq", "/login");
    cy.contains("h1", "Login").should("be.visible");
  });

  it("shows an error for invalid credentials", () => {
    cy.intercept("POST", "/api/user/login", {
      statusCode: 401,
      body: { message: "Invalid credentials" },
    }).as("login");

    cy.visit("/login");
    cy.get("#email").type("hero@example.com");
    cy.get("#password").type("wrong-password");
    cy.contains("button", "Login").click();

    cy.wait("@login");
    cy.get(".error").should("have.text", "Invalid credentials");
    cy.location("pathname").should("eq", "/login");
  });

  it("logs in, lands on the originally requested page, and can sign out", () => {
    cy.intercept("POST", "/api/user/login", {
      statusCode: 200,
      body: { token: "fake.jwt.token" },
    }).as("login");
    // Character sheet page fetches data once authenticated; stub any /api calls it makes.
    cy.intercept("GET", "/api/**", { statusCode: 200, body: [] });

    cy.visit("/character-sheet");
    cy.location("pathname").should("eq", "/login");

    cy.get("#email").type("hero@example.com");
    cy.get("#password").type("secret123");
    cy.contains("button", "Login").click();

    cy.wait("@login").its("request.body").should("deep.equal", {
      email: "hero@example.com",
      password: "secret123",
    });
    cy.location("pathname").should("eq", "/character-sheet");
    cy.window().its("localStorage.token").should("eq", "fake.jwt.token");

    // Navbar swaps Login/Register for Sign out
    cy.contains("a.navbar-link", "Sign out").should("be.visible");
    cy.contains("a.navbar-link", "Login").should("not.exist");

    cy.contains("a.navbar-link", "Sign out").click();
    cy.window().its("localStorage").invoke("getItem", "token").should("be.null");
    cy.contains("a.navbar-link", "Login").should("be.visible");
  });
});
