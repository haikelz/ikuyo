const stockMarket = {
  code: "ID",
  label: "Indonesia",
  title: "IDX Composite (IHSG)",
  symbol: "IHSG",
  source: "Stock API (IHSG)",
  fetchedAt: "2026-08-25T03:45:00Z",
  data: [
    { date: "2026-08-24", open: 8100, high: 8150, low: 8050, close: 8110, volume: 120_000 },
    { date: "2026-08-25", open: 8120, high: 8190, low: 8070, close: 8177.25, volume: 140_000 },
  ],
};

function visitStock() {
  cy.visit("/stock", {
    onBeforeLoad(window) {
      window.addEventListener("astro:hydration-error", (event) => {
        throw (event as CustomEvent<{ error: unknown }>).detail.error;
      });
    },
  });
}

describe("IHSG market data", () => {
  it("renders the live IHSG feed without a market selector", () => {
    cy.intercept("GET", "/api/stock", stockMarket).as("stock");

    visitStock();
    cy.wait("@stock");

    cy.contains("Stock API (IHSG)").should("be.visible");
    cy.contains("8.177,25").should("be.visible");
    cy.contains("button", "Indonesia (IHSG)").should("not.exist");
  });

  it("shows an error when the IHSG feed request fails", () => {
    cy.intercept("GET", "/api/stock", { statusCode: 502 }).as("stock");

    visitStock();
    cy.wait("@stock");

    cy.contains("Gagal Memuat Data Market").should("be.visible");
  });

  it("distinguishes unavailable provider data from a failed request", () => {
    cy.intercept("GET", "/api/stock", {
      ...stockMarket,
      data: [],
      errorMessage: "Data IHSG belum tersedia dari penyedia data.",
    }).as("stock");

    visitStock();
    cy.wait("@stock");

    cy.contains("Data Market Belum Tersedia").should("be.visible");
    cy.contains("Data IHSG belum tersedia dari penyedia data.").should("be.visible");
    cy.contains("Gagal Memuat Data Market").should("not.exist");
  });
});
