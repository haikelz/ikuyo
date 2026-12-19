const nowSeconds = () => Math.floor(Date.now() / 1000);

describe("Home machine status", () => {
  it("shows Online for a heartbeat within the last two minutes", () => {
    cy.intercept("GET", "/api/status", { lastSeen: nowSeconds() - 30, now: nowSeconds() }).as(
      "status",
    );

    cy.visit("/");
    cy.wait("@status");

    cy.get('[data-cy="machine-status"]')
      .should("have.attr", "data-state", "online")
      .and("contain.text", "Online");
  });

  it("shows how long the machine has been offline", () => {
    cy.intercept("GET", "/api/status", { lastSeen: nowSeconds() - 7200, now: nowSeconds() }).as(
      "status",
    );

    cy.visit("/");
    cy.wait("@status");

    cy.get('[data-cy="machine-status"]')
      .should("have.attr", "data-state", "offline")
      .and("contain.text", "Offline since 2 hours ago");
  });

  it("hides the status when the heartbeat endpoint fails", () => {
    cy.intercept("GET", "/api/status", { statusCode: 502 }).as("status");

    cy.visit("/");
    cy.wait("@status");

    cy.get('[data-cy="machine-status"]').should("not.exist");
    cy.get('[data-cy="open-to-work-badge"]').should("be.visible");
  });
});
