# StockFlow short demonstration

Start the application using the README instructions, then open the dashboard.

1. Select **Add product**. Enter Notebook, SKU DEMO-NB, category Stationery, unit cost 250.00, opening quantity 12 and reorder threshold 10. Save.
2. Find Notebook in **Products**. Its unit cost should display ₹250.00 and its status should be In stock.
3. Select the product's stock movement button. Choose Stock out, enter 5 and save.
4. Open **Reorder alerts**. Notebook should now show 7 units and Low stock.
5. Open **Stock movements** to see the opening stock and withdrawal. Return to Products and select **Export CSV** to download the filtered catalog.

To demonstrate the validation, attempt a stock withdrawal of 8 for Notebook. The API should reject it and leave the quantity at 7.
