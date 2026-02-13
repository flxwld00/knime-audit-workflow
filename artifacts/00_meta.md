# Incorrect Totals Audit Test Workflow
## Comprehensive Audit Documentation

**Workflow:** KNIME Audit Starter Pack -- Incorrect Totals

**Workflow Version:** 5.7.0.v202509011500

**Original Author:** Brijesh AH

**Last Modified:** 2025-10-02

**Audit Objective:** Identify transactions where the recorded document total (e.g., invoice total, PO line total) does not match the amount that should result from the underlying calculation (quantity x unit price).

**Risk Addressed:** Incorrect or manipulated totals can lead to overpayments/underpayments, misstated expenses/revenue, and potential fraud (e.g., changing the invoice total while leaving quantity and price unchanged). Data-quality issues (missing values, wrong formats, invalid dates) can also hide or distort exceptions.

---

## 1. Workflow Overview

### Purpose
This workflow provides a guided, dashboard-driven audit test for detecting incorrect total amounts in transactional data such as invoices, purchase orders, or accounts receivable. The auditor uploads an Excel file containing transaction records, reviews dataset statistics and data-quality checks, selects the relevant fields (quantity, unit price, total amount, date), and the workflow computes an expected total (quantity multiplied by unit price) and compares it to the recorded total. Rows where the expected total differs from the recorded total are flagged as exceptions and presented in an analysis dashboard, from which an audit-ready report can be generated.

### Audit Objective
This test identifies transactions where the recorded document total does not match the amount that should result from the underlying calculation of quantity multiplied by unit price. Incorrect or manipulated totals can lead to overpayments, underpayments, misstated expenses or revenue, and potential fraud -- for example, an invoice total that has been altered while the quantity and unit price remain unchanged. The workflow also addresses the risk that data-quality issues such as missing values, incorrect formats, or invalid dates may hide or distort these exceptions, which is why dedicated validation steps precede the core analysis.

### Workflow Architecture
The workflow is structured into 6 major processing stages:

1. **File Upload** -- Enables the auditor to provide the transaction dataset in Excel format and converts it into a tabular format for processing by the remaining stages.
2. **Statistics of Dataset** -- Provides a quick profile of the dataset including row and column counts, basic numeric summaries, and missing-value indicators, while passing the data forward unchanged.
3. **Data Validation** -- Runs optional data-quality checks covering numeric validity, string evaluation, date validation, missing values, and range/threshold boundaries to assess the dataset's readiness for the incorrect-totals test.
4. **Field Selection** -- Enables the auditor to map the correct columns (quantity, unit price, total amount, invoice date, and other relevant fields) and stores these choices for use in downstream computations.
5. **Incorrect Totals** -- Computes expected totals (quantity multiplied by unit price), compares them against the recorded totals, computes the differences, and labels and formats exception rows for review.
6. **Analysis Dashboard & Report** -- Presents the results in an interactive dashboard and supports audit documentation by generating a downloadable report and an exception package for follow-up or escalation.

---

## 2. Input Data Sources

### Expected Input Format
The workflow receives its input through a file upload interface in the first processing stage. The auditor uploads an Excel file (.xlsx or .xls) containing transactional data. An Excel Reader step parses the uploaded file into a tabular dataset, and a preview is displayed so the auditor can verify that the correct file was loaded.

The specific column structure depends on the dataset uploaded by the auditor. The workflow accepts any tabular Excel dataset and allows the auditor to select relevant fields during execution. In the Field Selection stage, the auditor maps four key columns from their dataset:

| Field Role | Description |
|------------|-------------|
| Quantity | The number of units in the transaction (e.g., items ordered or delivered) |
| Unit Price | The price per unit for the transaction line item |
| Total Amount | The recorded document total to be verified against the computed expected total |
| Date | The transaction or invoice date, used for filtering and reporting purposes |

Additional columns present in the uploaded file are retained and passed through the workflow for reference in the final exception report.

### Data Volume
The workflow handles datasets of varying sizes. No specific volume limitations are indicated in the configuration. The auditor may upload data covering any population of transactions relevant to the audit scope, ranging from a focused sample to a complete dataset extract.

---

## 3. Processing Steps -- Complete Node Documentation
