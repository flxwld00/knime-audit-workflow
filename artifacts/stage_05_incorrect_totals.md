<!-- STAGE_CONTEXT:
stage_number: 5
stage_objective: "Calculate expected totals (quantity × unit price), compare against the recorded total, compute differences, and label/format exception rows for review."
workflow_objective: "Identify transactions where the recorded document total (e.g., invoice total, PO line total) does not match the amount that should result from the underlying calculation (quantity × unit price)."
risk_addressed: "Incorrect or manipulated totals can lead to overpayments/underpayments, misstated expenses/revenue, and potential fraud (e.g., changing the invoice total while leaving quantity and price unchanged). Data-quality issues (missing values, wrong formats, invalid dates) can also hide or distort exceptions."
risk_focus: "Over/understated totals from error, rounding, pricing issues, or intentional manipulation; potential overpayments and financial misstatement."
-->

### 3.5 STAGE 5: Incorrect Totals (Component #234)
**Component Name:** Incorrect Totals
**Component Annotation:** "Identify Transactions with Incorrect Totals"

This stage performs the core audit analytic by calculating expected totals from the quantity and unit price fields, then comparing those expected totals against the recorded document totals. For each transaction, the workflow computes the difference between the expected and recorded amounts, labels rows as having a variance or no variance, and formats the results for clear presentation. The output includes both a pie chart summarizing the distribution of exceptions and a detailed data table enabling auditors to inspect individual discrepancies.

#### 3.5.1 Component Input (#1)
**What it does:** Receives the transaction dataset and the auditor's field-mapping selections (Quantity, Unit_Price, Vendor_ID, and Invoice_Total flow variables) from the preceding Field Selection stage.

**Audit purpose:** Establishes the data flow entry point for this stage, ensuring that both the transaction data and the auditor's column mappings are available for the incorrect totals calculation.

#### 3.5.2 Parameterize column selection (#66) - Metanode
**What it does:** Converts the auditor's field-mapping variables (Quantity, Unit_Price, Invoice_Total) into a collection-based variable that dynamically controls which columns are included in downstream filtering, ensuring the correct fields are used for the recalculation.

**Audit purpose:** Translates the auditor's column selections into a format that can drive dynamic column filtering, ensuring the incorrect totals test operates on the exact fields the auditor identified as quantity, unit price, and invoice total.

##### Top-Level Nodes within Parameterize column selection:

###### Variable to Table Row (#56)
**What it does:** Converts the Quantity, Unit_Price, Vendor_ID, and Invoice_Total flow variables into a single table row, making the auditor's field-mapping choices available as tabular data for further processing.

**Audit purpose:** Transforms the auditor's column-mapping selections into a structured format that can be combined into a collection variable, supporting the dynamic parameterization of the incorrect totals calculation.

###### Create Collection Column (#57)
**What it does:** Combines the Quantity, Unit_Price, and Invoice_Total column name values into a single collection column named "Included_values," which represents the set of columns needed for the recalculation.

**Audit purpose:** Consolidates the auditor's selected field names into a single variable that will control which columns are retained for the expected total computation, ensuring only the relevant fields participate in the audit test.

###### Table Row to Variable (#58)
**What it does:** Converts the "Included_values" collection column back into a flow variable, making it available to control the downstream Column Filter node dynamically.

**Audit purpose:** Completes the parameterization chain by producing a flow variable that drives column selection, ensuring the recalculation uses exactly the fields the auditor mapped in the previous stage.

#### 3.5.3 Column Filter (#59)
**What it does:** Filters the dataset to retain only the columns identified by the auditor's field selections (controlled dynamically by the "Included_values" flow variable from the Parameterize metanode), isolating the quantity, unit price, and invoice total fields needed for the recalculation.

**Audit purpose:** Restricts the dataset to the specific fields required for computing expected totals, ensuring the recalculation operates on the correct quantity, unit price, and invoice total columns as mapped by the auditor.

#### 3.5.4 Expression (#4)
**What it does:** Computes the expected total for each transaction by multiplying the Quantity value by the Unit Price value, appending the result as a new column named "Corrected_Total."

**Audit purpose:** Performs the core recalculation that is central to this audit test, independently deriving what each transaction total should be based on quantity and unit price, providing the benchmark against which the recorded invoice total is compared.

#### 3.5.5 Expression (#67)
**What it does:** Computes the difference between the Corrected_Total and the Invoice Total for each transaction, rounding the result to two decimal places, and appends it as a new column named "Difference."

**Audit purpose:** Quantifies the exact monetary discrepancy between the expected and recorded totals for each transaction, enabling auditors to identify and prioritize transactions where the recorded amount deviates from the calculated amount.

#### 3.5.6 Expression (#61)
**What it does:** Labels each transaction row based on the Difference value, assigning a Status of "No Variance" when the difference is zero, or "Diffrence in Total" when any non-zero difference exists.

**Audit purpose:** Classifies every transaction as either matching or mismatched, providing a clear exception flag that enables auditors to quickly distinguish records requiring further investigation from those that reconcile correctly.

#### 3.5.7 Column Filter (#62)
**What it does:** Filters the original dataset on a separate branch to retain only the contextual identification columns: Inv_No., Vendor Name, and Invoice Date.

**Audit purpose:** Preserves key transaction identifiers that are not part of the recalculation but are essential for auditors to trace exceptions back to specific invoices, vendors, and dates during follow-up investigation.

#### 3.5.8 Column Appender (#63)
**What it does:** Combines the recalculation results (Corrected_Total, Difference, and Status columns from the calculation branch) with the contextual identification columns (Inv_No., Vendor Name, and Invoice Date from the filter branch) into a single unified table.

**Audit purpose:** Reassembles the full audit result set by joining calculated exception data with transaction identifiers, giving auditors a complete view that links each discrepancy to its source document and vendor.

#### 3.5.9 Color Manager (#40)
**What it does:** Assigns visual color coding to rows based on the Status column, applying a distinct color for "Diffrence in Total" exceptions and a separate color for "No Variance" rows.

**Audit purpose:** Provides immediate visual differentiation between exception and non-exception transactions, enabling auditors to quickly spot incorrect totals in charts and tables without reading individual status values.

#### 3.5.10 Text View (#39)
**What it does:** Displays a heading labeled "Incorrect Totals" at the top of the stage's dashboard interface.

**Audit purpose:** Provides a clear title for the results display, orienting auditors to the purpose of the dashboard and establishing context for the exception data presented below.

#### 3.5.11 Pie Chart (#42)
**What it does:** Displays a pie chart categorized by the Status column using a count-based aggregation, showing the proportion of transactions labeled "No Variance" versus "Diffrence in Total," with both absolute counts and percentages displayed in the labels.

**Audit purpose:** Provides auditors with an at-a-glance visual summary of how many transactions have incorrect totals relative to the total population, supporting a quick assessment of the scope and prevalence of discrepancies.

#### 3.5.12 String to Number (#65)
**What it does:** Converts the "Variance" column from a string data type to a numeric (double) data type, using a period as the decimal separator.

**Audit purpose:** Ensures the variance values are stored as proper numeric data so they can be correctly formatted with decimal precision and used in subsequent number formatting, preventing display or sorting issues that could mislead auditors reviewing exception amounts.

#### 3.5.13 Column Resorter (#55)
**What it does:** Reorders the table columns into a logical sequence: Vendor ID, Vendor Name, Inv_No., Quantity, Unit Price, Invoice Total, Corrected_Total, Difference, Status, Variance, and Invoice Date.

**Audit purpose:** Arranges the output fields in a logical order that groups vendor and invoice identifiers first, followed by the calculation fields, exception indicators, and dates, making the results table intuitive for auditors to read and review.

#### 3.5.14 Number Format Manager (#64)
**What it does:** Formats the Unit Price, Invoice Total, Corrected_Total, and Variance columns to display exactly two decimal places with comma-separated thousands grouping.

**Audit purpose:** Ensures all monetary values are presented in a consistent, professional currency-like format, reducing the risk of misinterpretation of amounts and supporting clear, audit-ready documentation of exception values.

#### 3.5.15 Table View (#41)
**What it does:** Displays an interactive data table showing columns including Vendor ID, Inv_No., Quantity, Unit Price, Invoice Total, Calculated_Total, Variance, and Status, with global search, column search, sorting, and row selection capabilities enabled.

**Audit purpose:** Enables auditors to examine individual transaction records in detail, search for specific vendors or invoices, sort by variance amounts, and select specific exception rows for further investigation or documentation of incorrect totals.

#### 3.5.16 Component Output (#51)
**What it does:** Passes the fully processed results table, containing all original fields along with the calculated totals, differences, status labels, and formatting, to the next stage in the workflow.

**Audit purpose:** Maintains data flow continuity by forwarding the complete exception analysis results to the Analysis Dashboard and Report stage for final presentation and audit report generation.

<!-- COVERAGE_IDS: #1,#51,#39,#59,#4,#67,#61,#62,#63,#40,#42,#65,#55,#64,#41,#66,#56,#57,#58 -->
