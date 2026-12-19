# IHSG history from an external API

## Current Behavior

The chart requests five market datasets from `ekel-backend`, which fetches from
Yahoo Finance and Stooq and retains prior datasets if refreshes fail.

## Target Behavior

Indonesia uses the IHSG API's daily history through an Ikuyo Pages Function. The
function reads the API origin from `STOCK_API_URL`. It can show IHSG even if
`ekel-backend` fails, and falls back to the old feed when the API fails. Other
markets and chart controls stay the same.

## Affected Users and Contract

Visitors to `/stock`; see [the website contract](../../product/website.md).

## Non-Goals

Intraday data, foreign-index provider changes, chart redesign, and deployment.
