# Execution Plan

## Goal and Scope

Keep IHSG updating from the IHSG API, with its origin in the `STOCK_API_URL`
environment variable. Leave the sibling `ekel-backend` repository unchanged.

## Risk

High-risk because this introduces an external provider and the site's first
Pages Function. The owner approved the Pages Function to preserve data
freshness. It needs no credentials or storage.

## Work Phases

1. Check the live API, response schema, and accepted symbols.
2. Add the Pages Function and merge its IHSG dataset with the legacy feed.
3. Verify fallback, local Pages routing, and the built chart.
