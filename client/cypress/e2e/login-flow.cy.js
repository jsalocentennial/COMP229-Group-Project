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

  it("logs in, creates a character, sees it listed and previewed, then signs out", () => {
    const newCharacter = {
      name: "Aragorn",
      class: "Fighter",
      race: "Human",
      experience: "250",
      level: "5",
    };
    // Fake "database": starts empty, fills up when the POST below is called.
    let savedCharacters = [];

    cy.intercept("POST", "/api/user/login", {
      statusCode: 200,
      body: { token: "fake.jwt.token" },
    }).as("login");

    cy.intercept("GET", "/api/characterSheet/getAllCharacters", (req) => {
      req.reply({ statusCode: 200, body: savedCharacters });
    }).as("getCharacters");

    cy.intercept("POST", "/api/characterSheet", (req) => {
      const created = { _id: "char-001", ...req.body };
      savedCharacters = [created];
      req.reply({ statusCode: 201, body: created });
    }).as("createCharacter");

    // 1. Visit the protected page and get sent to login
    cy.visit("/character-sheet");
    cy.location("pathname").should("eq", "/login");

    // 2. Log in
    cy.get("#email").type("hero@example.com");
    cy.get("#password").type("secret123");
    cy.contains("button", "Login").click();

    cy.wait("@login").its("request.body").should("deep.equal", {
      email: "hero@example.com",
      password: "secret123",
    });
    cy.location("pathname").should("eq", "/character-sheet");
    cy.window().its("localStorage.token").should("eq", "fake.jwt.token");
    cy.contains("a.navbar-link", "Sign out").should("be.visible");

    // 3. No characters yet
    cy.wait("@getCharacters");
    cy.contains("You haven't created any characters yet.").should("be.visible");

    // 4. Fill in the form and create one character
    cy.get("#name").type(newCharacter.name);
    cy.get("#class").select(newCharacter.class);
    cy.get("#race").select(newCharacter.race);
    cy.get("#experience").clear().type(newCharacter.experience);
    cy.get("#level").clear().type(newCharacter.level);
    cy.contains("button", "Create character and Preview").click();

    cy.wait("@createCharacter").its("request.body").should("deep.equal", newCharacter);

    // 5. The page reloads. The new character must now be listed...
    cy.wait("@getCharacters");
    cy.contains("You haven't created any characters yet.").should("not.exist");
    cy.get(".saved-characters li")
      .should("have.length", 1)
      .first()
      .should("contain.text", "Aragorn")
      .and("contain.text", "Human Fighter")
      .and("contain.text", "Level 5");

    // ...and shown in the preview canvas (the app stores the preview character locally)
    cy.window().its("localStorage.characterData").then((raw) => {
      const saved = JSON.parse(raw);
      expect(saved.name).to.eq("Aragorn");
      expect(saved.class).to.eq("Fighter");
      expect(saved.race).to.eq("Human");
    });
    cy.get(".character-preview-container canvas").should("be.visible");

    // 6. Sign out
    cy.contains("a.navbar-link", "Sign out").click();
    cy.window().its("localStorage").invoke("getItem", "token").should("be.null");
    cy.contains("a.navbar-link", "Login").should("be.visible");
  });
});
