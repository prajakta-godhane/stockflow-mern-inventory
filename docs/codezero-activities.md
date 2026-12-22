# CodeZero development activities

## 1. Architecture explanation

**Prompt:** Explain the StockFlow application architecture and how React, Express, Node.js and MongoDB work together. Do not modify any files.

**How it helped:** CodeZero described the general request flow and identified that it could not locate StockFlow in its organization index or the available scratch directory.

**Independent verification:** The React client is in `client/src/main.jsx`, Express routes are in `server/src/app.js`, the Node entry point is in `server/src/index.js` and Mongoose models are in `server/src/models.js`. The general explanation matches these layers, but CodeZero did not inspect the source.

**Outcome:** The architecture was checked against the implementation. No code change was needed. Project-specific analysis remains limited by the missing source context.

## 2. Stock withdrawal behavior

**Prompt:** Trace how StockFlow handles stock withdrawals. Suggest one improvement and explain the relevant files. Do not edit files.

**How it helped:** CodeZero identified the likely files and suggested an atomic stock deduction to prevent concurrent withdrawals from taking inventory below zero. Its response reported access to the file index only and could not verify source contents.

**Independent verification:** The movement route in `server/src/app.js` validates the request and calls the repository. In `server/src/repository.js`, an outgoing movement already filters for quantity at least equal to the withdrawal and applies the decrement and history entry in one MongoDB update. The MongoDB integration test was rerun against a temporary instance. Two simultaneous withdrawals of seven from ten yielded one success and one conflict, leaving three units. All four tests passed.

**Outcome:** The suggested behavior was already implemented and verified. No code change was made.

## 3. INR display

**Prompt:** Explain how StockFlow stores and displays Indian rupees. Suggest one display improvement. Do not edit files.

**How it helped:** CodeZero suggested a consistent `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })` formatter for Indian digit grouping and the rupee symbol. It could not inspect source contents.

**Independent verification:** In `client/src/main.jsx`, the shared money formatter already uses those options and divides stored minor units by 100. Product prices and the dashboard total use it. The form converts rupees to integer paise on submission. The legacy `unitCostCents` field in the model and API represents paise. CSV uses decimal values with an INR column heading.

**Outcome:** The suggested formatting was already present for displayed monetary values. No code change was needed. Movement history currently has no price column.

## 4. Workflow test

**Prompt:** Suggest an additional product workflow test for StockFlow. Explain the expected result. Do not edit files.

**How it helped:** CodeZero suggested testing a withdrawal of six units from a product with five. It expected a client error, unchanged quantity and no successful withdrawal in history. It could not inspect existing tests.

**Independent verification:** `server/test/workflows.test.js` already rejects an excessive withdrawal with HTTP 409 and checks the subsequent quantity and history count. `server/test/mongo.test.js` also tests concurrent withdrawals against MongoDB. The four-test suite passed with the temporary MongoDB instance.

**Outcome:** The existing tests cover the core behavior. A separate test asserting unchanged quantity and history immediately after a rejected withdrawal could make the intent clearer. This remains a suggested follow-up.
