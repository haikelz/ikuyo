describe("Experience pages", () => {
  it("links every homepage experience with a detail page, and each link resolves", () => {
    cy.visit("/");

    cy.get('[data-cy="experience"] [data-cy="experience-link"]')
      .should("have.length.greaterThan", 0)
      .each(($link) => {
        const href = $link.attr("href") ?? "";
        expect(href).to.match(/^\/experiences\/[a-z0-9-]+\/$/);
        cy.request(href).its("status").should("eq", 200);
      });
  });

  it("keeps homepage experience rows to company, role, and dates", () => {
    cy.visit("/");

    cy.get('[data-cy="experience"] article').should("have.length.greaterThan", 0);
    cy.get('[data-cy="experience"] li').should("not.exist");
  });

  it("does not build pages for experiences without detail", () => {
    cy.request({ url: "/experiences/undisclosed-1/", failOnStatusCode: false })
      .its("status")
      .should("eq", 404);
  });

  it("renders an experience article with its role and highlights", () => {
    cy.visit("/experiences/linkupcareer");

    cy.title().should("eq", "Linkupcareer.id — Haikel (海克尔)");
    cy.get("h1").should("contain.text", "Linkupcareer.id");
    cy.get('[data-cy="description"]').should("not.be.empty");
    cy.get('[data-cy="article-meta"] [data-cy="experience-position"]').should(
      "contain.text",
      "IT Staff",
    );
    cy.get('[data-cy="experience-highlights"] li').should("have.length", 2);
    cy.get('button[aria-label="back to experiences"]').should("be.visible");
  });
});
