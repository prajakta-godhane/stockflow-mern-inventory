# CodeZero development activities

## 1. Architecture explanation — attempted

**Prompt:** Explain the StockFlow application architecture and how React, Express, Node.js and MongoDB work together. Do not modify any files.

**How it helped:** CodeZero described the general request flow and identified that it could not locate StockFlow in its organization index or the available scratch directory.

**Independent verification:** The actual project has a React client in `client/src/main.jsx`, Express routes in `server/src/app.js`, a Node entry point in `server/src/index.js` and Mongoose models in `server/src/models.js`. The general explanation matches these layers, but CodeZero did not inspect those files.

**Outcome:** The architecture was checked against the source. Project-specific analysis remains to be repeated after connecting the repository.

## Follow-up activities to complete

The following are prompts, with outcomes pending actual CodeZero responses.

### 2. Stock movement behavior

Ask CodeZero to trace a withdrawal through the form, API and MongoDB update. Independently compare the explanation with `server/src/repository.js` and run the stock movement tests. Record the suggestion and outcome.

### 3. INR display

Ask CodeZero to explain the INR formatting and suggest a display improvement. Check the formatter and CSV labels in `client/src/main.jsx`. Record what was accepted or declined and why.

### 4. Workflow tests

Ask CodeZero to suggest an additional product workflow test. Inspect the suggestion against `server/test/workflows.test.js`, run the relevant tests and record the result.
