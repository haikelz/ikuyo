const availableMarket = {
  code: "US",
  label: "America",
  title: "S&P 500",
  symbol: "GSPC",
  source: "Test market source",
  fetchedAt: "2026-08-23T00:00:00Z",
  data: [
    {
      date: "2026-08-20",
      open: 7900,
      high: 7950,
      low: 7880,
      close: 7930,
      volume: 1_000_000,
    },
    {
      date: "2026-08-21",
      open: 7930,
      high: 8010,
      low: 7910,
      close: 7990,
      volume: 1_200_000,
    },
  ],
};

const marketResponse = {
  code: 200,
  message: "market data retrieved successfully",
  data: [
    {
      code: "ID",
      label: "Indonesia",
      title: "IDX Composite (IHSG)",
      symbol: "IHSG",
      source: "Test market source",
      fetchedAt: "2026-08-23T00:00:00Z",
      data: [],
      errorMessage: "Data Indonesia belum tersedia dari penyedia data.",
    },
    availableMarket,
  ],
};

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
  it("prefers Ikuyo's live IHSG feed and keeps the other markets selectable", () => {
    cy.intercept("GET", "/api/stock", stockMarket).as("stock");
    cy.intercept("GET", "**/api/v1/ihsg/markets", {
      ...marketResponse,
      data: [
        { ...stockMarket, source: "Legacy stock source", data: availableMarket.data },
        availableMarket,
      ],
    });

    visitStock();
    cy.wait("@stock");

    cy.contains("Stock API (IHSG)").should("be.visible");
    cy.contains("8.177,25").should("be.visible");
    cy.contains("Legacy stock source").should("not.exist");
    cy.contains("button", "Indonesia (IHSG)").click();
    cy.contains('[role="option"]', "America (GSPC)").click();
    cy.contains("7.990,00").should("be.visible");
  });

  it("renders live IHSG when the legacy backend fails", () => {
    cy.intercept("GET", "/api/stock", stockMarket).as("stock");
    cy.intercept("GET", "**/api/v1/ihsg/markets", { statusCode: 404 });

    visitStock();
    cy.wait("@stock");

    cy.contains("8.177,25").should("be.visible");
    cy.contains("Gagal Memuat Data Market").should("not.exist");
  });

  it("falls back to an available market after a successful response", () => {
    cy.intercept("GET", "/api/stock", { statusCode: 502 });
    cy.intercept("GET", "**/api/v1/ihsg/markets", marketResponse).as("markets");

    visitStock();
    cy.wait("@markets");

    cy.contains("S&P 500").should("be.visible");
    cy.contains("7.990,00").should("be.visible");
    cy.contains("Gagal Memuat Data Market").should("not.exist");
  });

  it("distinguishes unavailable provider data from a failed request", () => {
    cy.intercept("GET", "/api/stock", { statusCode: 502 });
    cy.intercept("GET", "**/api/v1/ihsg/markets", {
      ...marketResponse,
      data: [marketResponse.data[0]],
    }).as("markets");

    visitStock();
    cy.wait("@markets");

    cy.contains("Data Market Belum Tersedia").should("be.visible");
    cy.contains("Data Indonesia belum tersedia dari penyedia data.").should("be.visible");
    cy.contains("Gagal Memuat Data Market").should("not.exist");
  });
});
