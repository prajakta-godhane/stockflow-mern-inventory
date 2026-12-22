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

## 3. INR display — pending

**Suggested prompt:** Explain how StockFlow stores and displays Indian rupees. Suggest one display improvement. Do not edit files.

**Verification plan:** Compare the response with the INR formatter and CSV labels in `client/src/main.jsx`. Record the actual suggestion and outcome after using CodeZero.

## 4. Workflow tests — pending

**Suggested prompt:** Suggest an additional product workflow test for StockFlow. Explain the expected result. Do not edit files.

**Verification plan:** Compare the suggestion with `server/test/workflows.test.js`, run any accepted test and record the outcome.
