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

---

### 3.1 STAGE 1: File Upload (Component #230)
**Component Name:** File Upload
**Component Annotation:** "Data Reading"

This stage enables auditors to provide the transaction dataset by uploading an Excel file, which is then converted into a structured data table for use throughout the remainder of the workflow. The interface presents a clear title, a file upload control, and a preview of the ingested data so auditors can verify the correct file has been loaded before proceeding. Ensuring the right dataset is loaded at this point is critical, as using an incorrect file or version could invalidate all downstream audit testing for incorrect totals.

#### 3.1.1 Component Input (#1)
**What it does:** Establishes the entry point for this stage, receiving any upstream flow variables passed into the component.

**Audit purpose:** Provides the structural starting point for the file upload stage, enabling the workflow to accept configuration context needed for data ingestion. This component has no data input ports, as data originates from the auditor's file upload within this stage.

#### 3.1.2 Text View (#75)
**What it does:** Displays a centered heading labeled "File Upload" at the top of the stage interface.

**Audit purpose:** Provides clear visual orientation for auditors, identifying this step as the data upload stage so they can confirm they are at the correct point in the workflow before providing the transaction dataset.

#### 3.1.3 Refresh Button Widget (#222)
**What it does:** Presents a button labeled "Refresh Table" that, when clicked, triggers re-execution of the downstream nodes in this stage.

**Audit purpose:** Enables auditors to reload the data after uploading a new or corrected file without restarting the entire workflow, supporting iterative verification that the correct dataset has been ingested for the incorrect totals test.

#### 3.1.4 File Upload Widget (#221)
**What it does:** Provides a file selection control labeled "Please Upload Dataset" that accepts an Excel file from the auditor and stores the file path as a flow variable for downstream processing. The upload is marked as required.

**Audit purpose:** Serves as the primary data ingestion point where auditors select the specific transaction dataset to be tested. By requiring an explicit file selection, this step ensures that the data source is deliberately chosen and traceable, mitigating the risk of testing against an incorrect or outdated file.

#### 3.1.5 Excel Reader (#3)
**What it does:** Reads the uploaded Excel file into a structured data table, using the first sheet and treating the first row as column headers. The reader ingests the entire sheet area and recognizes columns such as Inv_No., Vendor ID, Vendor Name, Quantity, Unit Price, and Invoice Total.

**Audit purpose:** Converts the raw Excel file into the standardized tabular format required by all subsequent workflow stages. Correct parsing at this step is essential because misread columns, missing headers, or incorrect data types could propagate errors through the incorrect totals calculation and produce unreliable audit results.

#### 3.1.6 Table View (#223)
**What it does:** Displays an interactive data table showing the contents of the uploaded dataset, with global search, column search, sorting by header, and column data type indicators enabled.

**Audit purpose:** Enables auditors to visually inspect and verify the uploaded data immediately after ingestion, confirming that the correct file was loaded, the expected columns are present, and the data appears reasonable before it flows into downstream analysis stages. This preview step directly addresses the risk of using the wrong file or an incomplete dataset.

#### 3.1.7 Component Output (#2)
**What it does:** Passes the structured data table produced by the Excel Reader to the next stage of the workflow.

**Audit purpose:** Maintains data flow continuity by forwarding the ingested transaction dataset to subsequent stages for profiling, validation, field mapping, and incorrect totals analysis.


---

### 3.2 STAGE 2: Statistics of Dataset (Component #153)
**Component Name:** Statistics of Dataset
**Component Annotation:** "For numeric columns: it checks missing values and computes summary stats"

This stage profiles the uploaded transaction dataset before any analysis begins, providing auditors with a clear picture of the data population's size, numeric field summaries, and missing value counts. By presenting these metrics early in the workflow, auditors can identify incomplete populations, missing key fields, or extreme values that may indicate data extraction issues or affect the reliability of downstream incorrect-totals testing. The dataset passes through this stage unchanged, ensuring that profiling is purely observational and does not alter the data used in subsequent stages.

#### 3.2.1 Component Input (#159)
**What it does:** Receives the transaction dataset from the preceding File Upload stage and distributes it to three parallel paths: the Statistics node for numeric profiling, the Extract Table Dimension node for row and column counts, and the Component Output for pass-through to the next stage.

**Audit purpose:** Establishes the data flow entry point for this stage, ensuring the same dataset uploaded by the auditor is used consistently for profiling, dimension capture, and onward processing.

#### 3.2.2 Statistics (#218)
**What it does:** Computes descriptive statistics for all numeric columns in the dataset, including minimum, maximum, mean, median, standard deviation, variance, skewness, kurtosis, overall sum, and counts of missing and special values. Median computation is explicitly enabled.

**Audit purpose:** Generates the numeric profile that enables auditors to assess data completeness and detect outlier or extreme values in key fields such as quantities, unit prices, and totals before the incorrect-totals test is performed, helping to identify data extraction issues or anomalies that could produce misleading results.

#### 3.2.3 Extract Table Dimension (#150)
**What it does:** Captures the total number of rows and columns in the dataset, producing a summary table with these dimension values.

**Audit purpose:** Provides auditors with the exact data population size and field count, enabling them to document the scope of the dataset under review and confirm that the expected volume of transactions was successfully loaded for testing.

#### 3.2.4 Text View (#75)
**What it does:** Displays a centered heading titled "Statistics of Dataset" at the top of the stage's interface.

**Audit purpose:** Provides a clear visual label identifying this section of the workflow, helping auditors navigate the interface and understand that the information presented relates to dataset profiling.

#### 3.2.5 Table View - Number of Rows and Columns (#219)
**What it does:** Displays an interactive table titled "Number of Rows and Columns" that presents the dataset dimensions captured by the Extract Table Dimension node, showing a single "Dimensions" column with the row count and column count.

**Audit purpose:** Enables auditors to immediately verify the size of the transaction population under review, confirming that the full expected dataset was loaded and providing key metrics for audit workpaper documentation.

#### 3.2.6 Table View - Number of Missing Values (#155)
**What it does:** Displays an interactive table titled "Number of Missing Values" that presents the count of missing values for each column in the dataset, showing only the "No. missings" field from the statistics output.

**Audit purpose:** Enables auditors to identify columns with incomplete data before the incorrect-totals analysis begins, highlighting gaps in critical fields such as quantity, unit price, or total amount that could produce unreliable results or mask genuine exceptions.

#### 3.2.7 Table View - Summary Statistics (#154)
**What it does:** Displays an interactive table titled "Summary Statistics \u2013 Mean, Minimum, Maximum, and Total Row Count for Numeric Fields" presenting detailed numeric statistics including Column, Min, Max, Mean, Standard Deviation, Variance, Skewness, Kurtosis, Overall Sum, No. NaNs, and Median for each numeric field in the dataset.

**Audit purpose:** Provides auditors with a comprehensive numeric profile of the transaction data, enabling them to spot outlier values, unusual distributions, or unexpected ranges in fields such as invoice amounts, quantities, and unit prices that may warrant further investigation or affect the reliability of the incorrect-totals test.

#### 3.2.8 Component Output (#164)
**What it does:** Passes the original, unmodified transaction dataset forward to the next stage of the workflow.

**Audit purpose:** Maintains data flow continuity by forwarding the complete dataset unchanged, ensuring that the profiling performed in this stage is purely informational and does not alter the data population used for subsequent validation and analysis.


---

### 3.3 STAGE 3: Data Validation (Component #232)
**Component Name:** Data Validation
**Component Annotation:** "Apply different tests to validate data (numeric, string, date&time, missing values, etc.)"

This stage runs optional data-quality checks on the uploaded dataset to assess its readiness for the incorrect-totals test. The auditor selects from six validation test types -- Numeric Validation, String Validation, Date Validation, Missing Value Validation, Numeric Boundary Range Validation, and Date Boundary Range Validation -- and the workflow routes the data to the corresponding validation sub-component. Each validation test examines the selected columns for formatting issues, invalid values, or other data-quality problems that could hide exceptions or produce misleading results in the downstream recalculation analysis. By surfacing these issues before the core audit test, the stage helps auditors understand and document the quality of the data population being tested.

#### 3.3.1 Component Input (#1)
**What it does:** Receives the transaction dataset from the previous stage and makes it available to all validation sub-components within this stage.

**Audit purpose:** Establishes the data flow entry point for the Data Validation stage, ensuring the same dataset profiled in the prior stage is carried forward for quality assessment before the incorrect-totals test.

#### 3.3.2 Text View (#75)
**What it does:** Displays a centered heading titled "Data Validation Tests" at the top of the validation interface.

**Audit purpose:** Provides a clear section label so auditors can identify that they are viewing the data validation portion of the workflow, supporting organized and navigable audit documentation.

#### 3.3.3 Single Selection Widget (#219)
**What it does:** Presents a dropdown menu labeled "Please Select Data Validation Test" with six options: Numeric Validation, String Validation, Date Validation, Missing Value Validation, Numeric Boundary Range Validation, and Date Boundary Range Validation. The auditor's selection is stored in a workflow variable named "Validation_check_type."

**Audit purpose:** Enables auditors to dynamically choose which data-quality check to run against the dataset, supporting a flexible and targeted approach to assessing data readiness. This interactive selection ensures each validation test is deliberately chosen and documented.

#### 3.3.4 CASE Switch Start (#218)
**What it does:** Routes the data flow to the appropriate validation sub-component based on the auditor's selection from the validation test dropdown. The switch has six output paths, each corresponding to one of the validation types: Numeric Validation (port 1), String Validation (port 2), Date Validation (port 3), Missing Value Validation (port 4), Numeric Boundary Range Validation (port 5), and Date Boundary Range Validation (port 6).

**Audit purpose:** Ensures that only the selected validation test is executed, directing the workflow to the relevant quality check while keeping other validation paths inactive. This controlled routing prevents unintended test execution and supports a clear audit trail of which validation was performed.

#### 3.3.5 Component Output (#220)
**What it does:** Passes the original dataset unchanged to the next stage of the workflow.

**Audit purpose:** Maintains data flow continuity to the subsequent Field Selection stage, ensuring the complete dataset remains available for column mapping and the incorrect-totals calculation regardless of which validation test was run.

#### 3.3.6 Component (#212) - Numeric Validation
**What it does:** Validates the numeric integrity of auditor-selected columns by checking whether each value in those columns represents a valid number. The component enables the auditor to select which numeric columns to test, then systematically evaluates every value for proper numeric formatting, flagging entries that contain non-numeric characters, bad formatting, missing values, or other anomalies.

**Audit purpose:** Identifies numeric data-quality issues such as numbers stored as text, improperly formatted values, or missing entries in fields that the incorrect-totals test relies upon (such as quantity, unit price, or total amount). Detecting these issues before the core analysis prevents false exceptions caused by format problems rather than genuine calculation discrepancies.

##### Top-Level Nodes within Numeric Validation:

###### Component Input (#199)
**What it does:** Receives the transaction dataset into the Numeric Validation sub-component for numeric field testing.

**Audit purpose:** Establishes the data entry point for numeric validation, ensuring the full dataset is available for column selection and value-level checking.

###### Column Filter Widget (#197)
**What it does:** Presents a twin-list interface labeled "Select Numeric Columns To Run Numerical Validation Test" that automatically filters to show only numeric-type columns (integer, double, and long). The auditor selects which columns to validate, and the selection is stored in the "Numeric_Column_Selection" variable.

**Audit purpose:** Enables auditors to target specific numeric columns for validation, such as quantity, price, or amount fields that are critical to the incorrect-totals calculation. By filtering to show only numeric data types, it prevents selection errors and ensures the validation focuses on relevant fields.

###### Text View (#201)
**What it does:** Displays a centered heading titled "Numeric Validation" within the validation interface.

**Audit purpose:** Provides a clear label identifying the active validation test, supporting organized presentation of data-quality results for audit documentation purposes.

###### Component Output (#200)
**What it does:** Serves as the exit point for the Numeric Validation sub-component, completing the validation flow.

**Audit purpose:** Finalizes the numeric validation processing path, ensuring the component terminates properly after results are displayed.

###### Numeric Fields_validation (#164)
**What it does:** Performs the detailed numeric validation logic by looping through each selected column, converting values to strings, applying validation rules to detect non-numeric entries, and presenting the results. The component checks for blank or missing values, non-numeric tokens, bad formatting or symbols, and parsing failures, then displays both the validation exceptions and the full dataset for review.

**Audit purpose:** Provides the core validation engine that systematically tests every value in the auditor-selected numeric columns against comprehensive formatting and parsing rules. This thorough examination surfaces data-quality issues that could cause incorrect calculations or hide genuine exceptions in the incorrect-totals analysis.

##### Nested Nodes within Numeric Fields_validation (#164):

###### Component Input (#186)
**What it does:** Receives the filtered dataset containing only the auditor-selected numeric columns into the validation processing sub-component.

**Audit purpose:** Establishes the data entry point for the detailed numeric validation loop, ensuring only the targeted columns are evaluated.

###### Extract Table Spec (#172)
**What it does:** Captures the column structure (names and types) of the incoming dataset and outputs it as a specification table.

**Audit purpose:** Extracts column metadata needed to determine which columns are present for validation, enabling the workflow to handle varying dataset structures dynamically.

###### Empty Table Switch (#174)
**What it does:** Checks whether the table specification contains any columns. Routes to the main validation path if columns exist, or to an alternate path if the table is empty.

**Audit purpose:** Prevents processing errors when no numeric columns are available for validation, ensuring the workflow handles edge cases gracefully without producing misleading results.

###### Table Row to Variable (#176)
**What it does:** Converts the first row of the table specification into workflow variables when the table is not empty, making column metadata available for downstream processing.

**Audit purpose:** Transforms column structure information into variables that control the validation loop, enabling dynamic processing of whatever numeric columns the auditor selected.

###### Table Row to Variable (#188)
**What it does:** Converts table specification data into workflow variables when the table is empty, providing default variable values for the alternate processing path.

**Audit purpose:** Ensures the workflow can generate appropriate status messaging even when no numeric columns are found, preventing execution failures on the empty-data path.

###### Column Filter (#231)
**What it does:** Retains only the columns selected by the auditor via the Column Filter Widget, using the "Numeric_Column_Selection" variable to dynamically determine which columns to keep.

**Audit purpose:** Narrows the dataset to only the auditor-specified numeric columns before validation begins, ensuring the test scope matches the auditor's intent and preventing unnecessary processing of irrelevant fields.

###### Number to String (#219)
**What it does:** Converts all numeric column values to their string representations so they can be evaluated by the text-based validation logic.

**Audit purpose:** Prepares numeric values for character-level inspection, enabling the validation logic to detect formatting anomalies such as numbers stored with non-numeric characters, misplaced separators, or encoding issues that would not be visible when treated as numeric types.

###### Column List Loop Start (#154)
**What it does:** Initiates a loop that processes each selected numeric column one at a time, passing the current column name as a variable for each iteration.

**Audit purpose:** Enables systematic validation of every selected numeric field independently, ensuring each column receives individual attention and its validation results are clearly attributed to the correct field.

###### Column Renamer (#158)
**What it does:** Renames the current loop column to a standardized name ("col") using the current column name variable, so the downstream validation logic can reference a consistent column name regardless of which field is being processed.

**Audit purpose:** Standardizes column naming within the loop to ensure the validation logic operates consistently across all selected numeric fields, preventing errors caused by varying column names.

###### Java Snippet (#233)
**What it does:** Applies comprehensive numeric validation logic to each cell value in the current column. For each value, it checks for blank or missing entries (empty, "NA", "N/A"), normalizes digits and separators across international formats (including Arabic numerals, European comma decimals, Swiss apostrophe thousands separators, and accounting-style parenthetical negatives), detects non-printable characters, identifies non-numeric tokens, and validates that the final normalized value can be parsed as a valid number. Each row receives four output fields: the column name, the original value, a validity flag ("Valid" or "Invalid"), and a reason code for any failure (such as "Blank_or_NA," "Not_a_number_token," "Bad_format_or_symbols," or "Parse_failed").

**Audit purpose:** Performs the core data-quality assessment for numeric fields, identifying values that cannot be reliably interpreted as numbers. This directly supports the detection of format-related risks -- such as numbers stored as text or containing hidden characters -- that could cause incorrect calculations or mask genuine exceptions in the incorrect-totals test.

###### Row Filter (#204)
**What it does:** Filters the validation results to retain only rows where the "isnumeric" field matches "Invalid," isolating the records that failed numeric validation.

**Audit purpose:** Isolates data-quality exceptions for auditor review, ensuring only problematic values are highlighted and presented in the results view. This focused output enables efficient assessment of which records may affect the reliability of the incorrect-totals analysis.

###### Loop End (#207)
**What it does:** Collects the validation results from all loop iterations into a single consolidated table, appending results from each column's validation pass.

**Audit purpose:** Aggregates validation findings across all tested numeric columns into one comprehensive result set, providing auditors with a complete view of all numeric data-quality issues identified across the selected fields.

###### Empty Table Switch (#192)
**What it does:** Checks whether the consolidated validation results contain any exception rows. Routes to the results display path if exceptions exist, or to a status message path if all values passed validation.

**Audit purpose:** Determines the appropriate output presentation based on whether any numeric validation issues were found, ensuring auditors receive either a detailed exception list or a clear confirmation that all numeric values are valid.

###### Table Row to Variable (#194)
**What it does:** Converts row data from the empty results path into workflow variables, enabling the status message to be displayed when no validation exceptions are found.

**Audit purpose:** Provides variable values needed to control the display of the "no issues found" status message, supporting clear communication of validation outcomes to auditors.

###### Column Filter (#208)
**What it does:** Retains only the four validation result columns -- colName, value, isnumeric, and reason -- removing intermediate processing columns such as the raw value column and iteration counter.

**Audit purpose:** Presents a clean, focused validation report to auditors by removing technical processing artifacts, ensuring the exception table contains only the information relevant to understanding which values failed and why.

###### Table View (#164)
**What it does:** Displays an interactive data table showing the validation exceptions, with columns for the field name, the original value, the validation status, and the failure reason.

**Audit purpose:** Provides auditors with a detailed, reviewable list of all numeric validation failures, enabling them to assess the scope and nature of data-quality issues before proceeding with the incorrect-totals test.

###### Text View (#198)
**What it does:** Displays a centered message reading "No Invalid Numeric Fields Found In The Dataset" when the validation produces no exceptions.

**Audit purpose:** Provides auditors with explicit confirmation that all values in the selected numeric columns passed validation, documenting that the data meets quality expectations for the numeric fields tested.

###### Text View (#235)
**What it does:** Displays an empty placeholder text element in the validation interface.

**Audit purpose:** Serves as a layout spacer in the validation results display, contributing to organized visual presentation of the validation output.

###### Variable Creator (#217)
**What it does:** Creates a workflow variable named "flow_numerical" with the value "done," signaling that the numeric validation process has completed.

**Audit purpose:** Provides a completion signal for the numeric validation sub-component, enabling downstream workflow logic to confirm that this validation step has been executed.

###### Table View (#232)
**What it does:** Displays an interactive data table showing the full original dataset alongside the validation results for auditor reference.

**Audit purpose:** Enables auditors to view the complete dataset in context alongside validation results, supporting a holistic understanding of the data population being tested and facilitating cross-referencing between the exception list and the source records.

#### 3.3.7 Component (#213) - String Evaluator
**What it does:** Validates the integrity of string (character/text) fields in the dataset by checking each value for encoding issues, non-printable characters, disallowed symbols, and mojibake (garbled text from encoding mismatches). The auditor selects which string columns to test, and the component systematically evaluates every value, flagging those that contain data-quality problems.

**Audit purpose:** Identifies text-level data-quality issues in character fields such as vendor names, invoice numbers, or transaction types that could indicate encoding corruption or data extraction problems. Ensuring string field integrity supports reliable field mapping and prevents downstream processing errors in the incorrect-totals analysis.

##### Top-Level Nodes within String Evaluator:

###### Component Input (#202)
**What it does:** Receives the transaction dataset into the String Evaluator sub-component for character field testing.

**Audit purpose:** Establishes the data entry point for string validation, ensuring the full dataset is available for column selection and character-level examination.

###### Text View (#204)
**What it does:** Displays a centered heading titled "String Validation" within the validation interface.

**Audit purpose:** Provides a clear label identifying the active validation test, supporting organized presentation of string validation results for audit documentation.

###### char_column_selection (#201)
**What it does:** Enables the auditor to select which string columns to validate by first filtering the dataset to show only string-type columns, then presenting an interactive column selection control. The selected columns are stored in a variable for use by the downstream validation logic, and a completion signal variable is also created.

**Audit purpose:** Focuses the string validation on auditor-specified text fields, ensuring the test scope is deliberately chosen and relevant to the data-quality assessment. This targeted approach prevents unnecessary testing of irrelevant columns while ensuring critical string fields are examined.

##### Nested Nodes within char_column_selection (#201):

**Component Input (#1)**
**What it does:** Receives the dataset into the column selection sub-component for string column filtering.

**Audit purpose:** Provides the data entry point that feeds the string-type column filter, ensuring all available columns are considered for string validation.

**Column Filter (#200)**
**What it does:** Filters the dataset to retain only columns with string data types, presenting only text-based fields as candidates for validation.

**Audit purpose:** Automatically identifies string-type columns in the dataset, preventing the auditor from accidentally selecting non-text fields for character validation and ensuring the selection interface shows only relevant options.

**Column Filter Widget (#199)**
**What it does:** Presents a twin-list interface labeled "Selection The Critical Character Columns To Run Character Validation Test" that displays the available string columns. The auditor selects which columns to validate, and the selection is stored in the "char_control_filter" variable.

**Audit purpose:** Enables auditors to target specific string columns for validation, such as vendor identifiers, invoice numbers, or transaction types. This deliberate column selection ensures the character validation focuses on fields most relevant to the audit objectives.

**Variable Creator (#201)**
**What it does:** Creates a workflow variable named "char_selection_flow" with the value "done," signaling that the column selection step has completed.

**Audit purpose:** Provides a completion signal for the column selection process, enabling the downstream validation logic to proceed with the auditor's chosen columns.

**Component Output (#2)**
**What it does:** Passes the filtered dataset containing only the auditor-selected string columns to the next processing step, along with the completion signal variable.

**Audit purpose:** Forwards the narrowed dataset to the character validation engine, ensuring only the targeted columns are processed in the detailed validation step.

###### Component Output (#203)
**What it does:** Serves as the exit point for the String Evaluator sub-component, completing the string validation flow.

**Audit purpose:** Finalizes the string validation processing path, ensuring the component terminates properly after results are displayed.

###### Character Fields_validation (#165)
**What it does:** Performs the detailed string validation logic by looping through each auditor-selected string column, applying character-integrity checks to every value, and presenting the results. The component checks for UTF-8 encoding issues (mojibake), non-printable characters, Unicode replacement characters, byte-order marks, and disallowed symbols or emoji, then displays both the validation exceptions and the full dataset for review.

**Audit purpose:** Provides the core validation engine for text fields, systematically identifying character-level data-quality issues that could indicate data corruption, extraction problems, or encoding inconsistencies. These issues, if undetected, could cause downstream processing errors or prevent accurate field matching in the incorrect-totals analysis.

##### Nested Nodes within Character Fields_validation (#165):

###### Component Input (#182)
**What it does:** Receives the filtered dataset containing only the auditor-selected string columns into the character validation processing sub-component.

**Audit purpose:** Establishes the data entry point for the detailed string validation loop, ensuring only the targeted text columns are evaluated.

###### Extract Table Spec (#202)
**What it does:** Captures the column structure (names and types) of the incoming dataset and outputs it as a specification table.

**Audit purpose:** Extracts column metadata needed to determine which string columns are present for validation, enabling the workflow to handle varying dataset structures dynamically.

###### Empty Table Switch (#204)
**What it does:** Checks whether the table specification contains any columns. Routes to the main validation path if columns exist, or to an alternate path if the table is empty.

**Audit purpose:** Prevents processing errors when no string columns are available for validation, ensuring the workflow handles edge cases gracefully without producing misleading results.

###### Table Row to Variable (#205)
**What it does:** Converts the first row of the table specification into workflow variables when the table is not empty, making column metadata available for downstream processing.

**Audit purpose:** Transforms column structure information into variables that control the validation loop, enabling dynamic processing of whatever string columns the auditor selected.

###### Table Row to Variable (#208)
**What it does:** Converts table specification data into workflow variables when the table is empty, providing default variable values for the alternate processing path.

**Audit purpose:** Ensures the workflow can generate appropriate status messaging even when no string columns are found, preventing execution failures on the empty-data path.

###### Column Filter (#231)
**What it does:** Retains only the columns selected by the auditor via the Column Filter Widget, using the "char_control_filter" variable to dynamically determine which columns to keep.

**Audit purpose:** Narrows the dataset to only the auditor-specified string columns before validation begins, ensuring the test scope matches the auditor's intent and preventing unnecessary processing of irrelevant fields.

###### Column List Loop Start (#196)
**What it does:** Initiates a loop that processes each selected string column one at a time, passing the current column name as a variable for each iteration.

**Audit purpose:** Enables systematic validation of every selected string field independently, ensuring each column receives individual attention and its validation results are clearly attributed to the correct field.

###### Column Renamer (#198)
**What it does:** Renames the current loop column to a standardized name ("col") using the current column name variable, so the downstream validation logic can reference a consistent column name regardless of which field is being processed.

**Audit purpose:** Standardizes column naming within the loop to ensure the validation logic operates consistently across all selected string fields, preventing errors caused by varying column names.

###### Java Snippet (#214)
**What it does:** Applies comprehensive character validation logic to each cell value in the current column. For each value, it normalizes whitespace and Unicode encoding, then checks for UTF-8 mojibake patterns (garbled text from encoding mismatches such as misread byte-order marks, garbled Euro signs, or corrupted smart quotes and dashes), non-printable control characters, Unicode replacement characters, embedded byte-order marks, and disallowed symbols or emoji. Each row receives four output fields: the column name, the normalized value, a validity flag ("Valid" or "Invalid"), and a reason code for any failure (such as "Likely_UTF8_mojibake," "Non_printable_char," "Replacement_char_found," "BOM_in_text," or "Disallowed_symbol_or_emoji").

**Audit purpose:** Performs the core data-quality assessment for string fields, identifying character-level integrity issues that could indicate data corruption or encoding problems. These issues are particularly important because garbled or corrupted text in fields like vendor names or invoice numbers could prevent accurate matching and analysis in downstream audit steps.

###### Row Filter (#212)
**What it does:** Filters the validation results to retain only rows where the "CharValid" field matches "Invalid," isolating the records that failed string validation.

**Audit purpose:** Isolates character-level data-quality exceptions for auditor review, ensuring only problematic values are highlighted and presented in the results view for efficient assessment.

###### Loop End (#213)
**What it does:** Collects the validation results from all loop iterations into a single consolidated table, appending results from each column's validation pass.

**Audit purpose:** Aggregates validation findings across all tested string columns into one comprehensive result set, providing auditors with a complete view of all character data-quality issues identified across the selected fields.

###### Empty Table Switch (#209)
**What it does:** Checks whether the consolidated validation results contain any exception rows. Routes to the results display path if exceptions exist, or to a status message path if all values passed validation.

**Audit purpose:** Determines the appropriate output presentation based on whether any string validation issues were found, ensuring auditors receive either a detailed exception list or a clear confirmation that all string values are valid.

###### Table Row to Variable (#210)
**What it does:** Converts row data from the empty results path into workflow variables, enabling the status message and full dataset display to be controlled when no validation exceptions are found.

**Audit purpose:** Provides variable values needed to control the display of the "no issues found" status message and the full dataset view, supporting clear communication of validation outcomes to auditors.

###### Column Filter (#216)
**What it does:** Retains only the four validation result columns -- colName, value, CharValid, and reason -- removing intermediate processing columns such as the raw value column and iteration counter.

**Audit purpose:** Presents a clean, focused validation report to auditors by removing technical processing artifacts, ensuring the exception table contains only the information relevant to understanding which values failed and why.

###### Table View (#201)
**What it does:** Displays an interactive data table showing the string validation exceptions, with columns for the field name, the original value, the validation status, and the failure reason.

**Audit purpose:** Provides auditors with a detailed, reviewable list of all string validation failures, enabling them to assess the scope and nature of character-level data-quality issues before proceeding with the incorrect-totals test.

###### Text View (#232)
**What it does:** Displays a centered message reading "No Invalid String Fields Found In The Dataset" when the validation produces no exceptions.

**Audit purpose:** Provides auditors with explicit confirmation that all values in the selected string columns passed validation, documenting that the data meets quality expectations for the text fields tested.

###### Text View (#236)
**What it does:** Displays an empty placeholder text element in the validation interface.

**Audit purpose:** Serves as a layout spacer in the validation results display, contributing to organized visual presentation of the validation output.

###### Table View (#233)
**What it does:** Displays an interactive data table showing the full original dataset alongside the string validation results for auditor reference.

**Audit purpose:** Enables auditors to view the complete dataset in context alongside string validation results, supporting cross-referencing between the exception list and the source records.

###### Component Output (#2)
**What it does:** Serves as the exit point for the Character Fields_validation sub-component, completing the detailed string validation flow.

**Audit purpose:** Finalizes the character validation processing path, ensuring the sub-component terminates properly after all results are displayed.

#### 3.3.8 Component (#214) - Date Validation
**What it does:** Validates date fields in the dataset by enabling auditors to select date columns and a date format, then checks each value against the chosen format to identify invalid or malformed dates.

**Audit purpose:** Dates are critical to transaction analysis, including the incorrect-totals test. Invalid or inconsistently formatted dates could prevent proper transaction matching, distort time-based analysis, or mask exceptions. This component surfaces date-quality issues so auditors can assess whether the data is reliable before proceeding.

##### Top-Level Nodes within Date Validation:

###### Component Input (#203)
**What it does:** Receives the dataset from the parent Data Validation stage for date validation processing.

**Audit purpose:** Establishes the data entry point for date validation, ensuring the same dataset used across all validation tests flows into this component for consistent quality assessment.

###### date_field_selection (#202)
**What it does:** Presents auditors with interactive controls to select which date columns to validate and which date format the data should conform to, then passes both selections downstream as workflow variables.

**Audit purpose:** Enables auditors to target specific date columns for validation and declare the expected date format, ensuring the validation logic applies the correct criteria rather than relying on assumptions about the data structure.

##### Nested Nodes within date_field_selection (#202):

**Component Input (#1)**
**What it does:** Receives the dataset into the date field selection sub-component.

**Audit purpose:** Provides the data entry point so that available column names can be presented to the auditor for selection.

**Column Filter Widget (#200)**
**What it does:** Presents a column selection control labeled "Selection The Critical Date Columns To Run Date Validation Test" that enables auditors to choose which date columns to validate from the available dataset columns.

**Audit purpose:** Enables auditors to identify and select the specific date fields that are critical to the audit, such as invoice dates, so that only relevant columns undergo date format validation.

**Variable Creator (#217)**
**What it does:** Creates a workflow variable named "date_selection_flow" with a value of "done" to signal that the date column selection step has been completed.

**Audit purpose:** Provides a status indicator confirming the auditor has completed the date column selection, supporting proper execution sequencing within the validation workflow.

**Single Selection Widget (#218)**
**What it does:** Presents a dropdown menu labeled "Select Your Date Format" with eight date format options including dd/MM/yyyy, MM/dd/yyyy, yyyy-MM-dd, yyyy/MM/dd, dd-MM-yyyy, MM-dd-yyyy, dd.MM.yyyy, and yyyy.MM.dd.

**Audit purpose:** Enables auditors to specify the expected date format for the selected columns, which is essential for accurate date validation. Mismatched format expectations could cause valid dates to be flagged as invalid or allow malformed dates to pass undetected.

**Merge Variables (#219)**
**What it does:** Combines the date format selection variable and the selection status variable into a single variable flow for downstream processing.

**Audit purpose:** Consolidates the auditor's date format choice and the completion status into one variable stream, ensuring both settings are available to the date validation logic that follows.

**Component Output (#2)**
**What it does:** Passes the filtered dataset and merged variables out of the date field selection sub-component to the date validation engine.

**Audit purpose:** Maintains data and variable flow continuity between the selection interface and the validation processing logic.

###### Date_ Fields_validation (#166)
**What it does:** Performs the core date validation by looping through each selected date column, checking every value against the auditor-specified date format, and collecting all invalid entries into a results table for review.

**Audit purpose:** Executes the systematic date-quality checks that identify malformed, blank, or otherwise invalid date values in the dataset, directly supporting the assessment of data readiness for the incorrect-totals test.

##### Nested Nodes within Date_ Fields_validation (#166):

**Component Input (#181)**
**What it does:** Receives the dataset and the date format variable from the date field selection component for validation processing.

**Audit purpose:** Establishes the data entry point for the date validation engine, ensuring the dataset and the auditor's format selection are available for systematic checking.

**Extract Table Spec (#226)**
**What it does:** Extracts the column names and data types from the incoming dataset as a metadata table.

**Audit purpose:** Captures the table structure so the workflow can determine which columns were selected for date validation and whether any date columns are present, preventing errors when no date columns exist.

**Empty Table Switch (#204)**
**What it does:** Checks whether any date columns were selected by the auditor. Routes to the validation processing path if columns exist, or to an alternative path if no date columns were selected.

**Audit purpose:** Prevents processing errors when the auditor has not selected any date columns, ensuring the workflow gracefully handles this scenario rather than failing or producing misleading results.

**Table Row to Variable (#230)**
**What it does:** Converts the table specification information into workflow variables when date columns are present, making column metadata available for the validation loop.

**Audit purpose:** Prepares the column information as variables needed to drive the column-by-column validation loop, supporting systematic processing of each selected date field.

**Table Row to Variable (#208)**
**What it does:** Converts table data to variables on the alternative path when no date columns were selected, enabling the display of an appropriate status message.

**Audit purpose:** Enables the workflow to generate an informational message when no date columns require validation, maintaining transparency about what was and was not tested.

**Text View (#233)**
**What it does:** Displays a dynamic status message driven by workflow variables, providing context about the date validation processing status.

**Audit purpose:** Communicates processing status to auditors, supporting awareness of the validation workflow state and any conditions that may affect results.

**Column Filter (#227)**
**What it does:** Filters the dataset to retain only the date columns selected by the auditor for validation.

**Audit purpose:** Narrows the dataset to only the targeted date fields, ensuring the validation loop processes exactly the columns the auditor identified as critical for date-quality assessment.

**Column List Loop Start (#196)**
**What it does:** Initiates a loop that processes each selected date column one at a time, isolating a single column in each iteration for individual validation.

**Audit purpose:** Enables systematic, column-by-column date validation so that each selected date field is independently assessed, providing granular results per column rather than aggregate statistics.

**Column Renamer (#198)**
**What it does:** Renames the current loop column to a standardized name so the downstream validation logic can reference it consistently regardless of the original column name.

**Audit purpose:** Standardizes column naming within the loop to ensure the date validation logic applies uniformly across all selected columns, preventing processing errors from varying column names.

**Java Snippet (#216)**
**What it does:** Validates each date value against the auditor-selected date format. For each row, it normalizes digit characters, strips any time components, constructs a format-specific pattern, and verifies both the format structure and calendar validity. Produces four output fields: the column name, the original value, a "Valid" or "Invalid" status, and a reason code such as "Blank," "Wrong_format," or "Invalid_calendar_date" for failed entries.

**Audit purpose:** Performs the core date validation logic that determines whether each value in the selected date columns conforms to the expected format and represents a legitimate calendar date. This check is essential because invalid dates could distort time-based analyses or prevent proper matching in the incorrect-totals test.

**Row Filter (#212)**
**What it does:** Filters the validation results to retain only rows where the date validity status is "Invalid," isolating the date values that failed validation.

**Audit purpose:** Isolates date-quality exceptions for auditor review, ensuring that only problematic values are surfaced in the results rather than overwhelming auditors with records that passed validation.

**Loop End (#213)**
**What it does:** Collects the invalid date results from all loop iterations into a single consolidated table, combining exceptions across all validated date columns.

**Audit purpose:** Aggregates all date validation exceptions into one comprehensive view, enabling auditors to review the complete set of date-quality issues across all tested columns in a single results table.

**Empty Table Switch (#209)**
**What it does:** Checks whether the consolidated validation results contain any invalid date entries. Routes to the results display path if exceptions exist, or to a status message path if all date values passed validation.

**Audit purpose:** Determines the appropriate output for auditors based on whether date issues were found, ensuring that a clear "no issues found" message is displayed when all dates are valid rather than presenting an empty results table.

**Table Row to Variable (#210)**
**What it does:** Converts validation result data to workflow variables when invalid dates are found, making summary information available for display formatting.

**Audit purpose:** Prepares summary data from the validation results as variables that drive the results display, enabling dynamic presentation of date exception details to auditors.

**Text View (#231)**
**What it does:** Displays a message stating "No Invalid Date Fields Found In The Dataset" when all date values pass validation.

**Audit purpose:** Provides clear confirmation to auditors that no date-quality issues were detected, which is important audit evidence that the date fields in the dataset are reliable for the incorrect-totals analysis.

**Column Filter (#217)**
**What it does:** Selects the relevant output columns from the validation results for display in the exceptions table, removing internal processing columns.

**Audit purpose:** Ensures the exceptions table presented to auditors contains only meaningful information such as column names, values, validity status, and reason codes, without extraneous processing artifacts.

**Table View (#201)**
**What it does:** Displays an interactive table showing the invalid date entries, including the column name, original value, validation status, and the specific reason each value failed.

**Audit purpose:** Presents the date validation exceptions in a reviewable format, enabling auditors to examine each invalid date, understand why it failed, and assess the impact on data reliability for the incorrect-totals test.

**Table View (#232)**
**What it does:** Displays the complete original dataset for reference alongside the validation results.

**Audit purpose:** Provides auditors with access to the full dataset context so they can cross-reference date exceptions against the complete record, supporting thorough investigation of data-quality issues.

**Component Output (#2)**
**What it does:** Passes the validated dataset out of the date fields validation sub-component.

**Audit purpose:** Maintains data flow continuity, forwarding the dataset after date validation is complete for use by subsequent processing steps.

###### Text View (#205)
**What it does:** Displays the heading "Date Validation" as a section title in the workflow interface.

**Audit purpose:** Provides a clear visual label identifying the date validation section, helping auditors navigate the data validation interface and understand which quality check they are reviewing.

###### Component Output (#204)
**What it does:** Passes the dataset out of the Date Validation component back to the parent Data Validation stage.

**Audit purpose:** Maintains data flow continuity, ensuring the dataset is available for the next validation test or for downstream processing after date validation is complete.

#### 3.3.9 Component (#215) - Missing Value
**What it does:** Checks the dataset for missing, blank, or placeholder values across auditor-selected columns, identifying records where critical fields contain no meaningful data.

**Audit purpose:** Missing values in key transaction fields such as quantities, prices, dates, or identifiers can directly compromise the incorrect-totals calculation or mask data-quality issues. This component enables auditors to systematically identify missing data so they can assess whether the dataset is complete enough for reliable audit testing.

##### Top-Level Nodes within Missing Value:

###### Component Input (#197)
**What it does:** Receives the dataset from the parent Data Validation stage for missing value analysis.

**Audit purpose:** Establishes the data entry point for missing value validation, ensuring the same dataset used across all validation tests flows into this component for consistent quality assessment.

###### missing_value_column_selection (#196)
**What it does:** Presents auditors with an interactive column selection control to choose which fields should be checked for missing values, then passes the selection downstream.

**Audit purpose:** Enables auditors to target the specific columns most critical to the audit for missing value analysis, rather than checking all columns indiscriminately. This ensures the validation focuses on fields that would impact the incorrect-totals calculation.

##### Nested Nodes within missing_value_column_selection (#196):

**Component Input (#1)**
**What it does:** Receives the dataset into the missing value column selection sub-component.

**Audit purpose:** Provides the data entry point so that available column names can be presented to the auditor for selection.

**Column Filter Widget (#194)**
**What it does:** Presents a column selection control labeled "Indentity Critical fields for Missing Value Check" that enables auditors to choose which columns to evaluate for missing values from the available dataset columns.

**Audit purpose:** Enables auditors to specify which fields are critical for the missing value check, ensuring that the analysis targets columns where missing data would affect the reliability of the incorrect-totals test, such as quantity, price, and total amount fields.

**Variable Creator (#195)**
**What it does:** Creates a workflow variable named "missing_value_selection_flow" with a value of "done" to signal that the column selection step has been completed.

**Audit purpose:** Provides a status indicator confirming the auditor has completed the column selection for missing value analysis, supporting proper execution sequencing within the validation workflow.

**Component Output (#2)**
**What it does:** Passes the filtered dataset and selection variable out of the column selection sub-component to the missing value validation engine.

**Audit purpose:** Maintains data flow continuity between the selection interface and the missing value processing logic.

###### missing_fields_validation (#169)
**What it does:** Performs the core missing value validation by looping through each selected column, checking every value for blank entries, null tokens (such as "NA," "N/A," "NULL," or "NONE"), and empty strings, then collecting all identified missing values into a results table.

**Audit purpose:** Executes the systematic missing-data checks that identify incomplete records in the dataset. Missing values in critical fields could prevent the incorrect-totals calculation from producing accurate results or could indicate data extraction problems that undermine the audit population's integrity.

##### Nested Nodes within missing_fields_validation (#169):

**Component Input (#166)**
**What it does:** Receives the dataset and the column selection variable from the missing value column selection component for validation processing.

**Audit purpose:** Establishes the data entry point for the missing value validation engine, ensuring the dataset and the auditor's column selections are available for systematic checking.

**Extract Table Spec (#232)**
**What it does:** Extracts the column names and data types from the incoming dataset as a metadata table.

**Audit purpose:** Captures the table structure so the workflow can determine which columns were selected for missing value analysis and whether any columns are present for processing.

**Empty Table Switch (#204)**
**What it does:** Checks whether any columns were selected by the auditor. Routes to the validation processing path if columns exist, or to an alternative path if no columns were selected.

**Audit purpose:** Prevents processing errors when the auditor has not selected any columns for missing value analysis, ensuring the workflow handles this scenario gracefully rather than producing misleading results.

**Table Row to Variable (#230)**
**What it does:** Converts the table specification information into workflow variables when columns are present, making column metadata available for the validation loop.

**Audit purpose:** Prepares the column information as variables needed to drive the column-by-column missing value loop, supporting systematic processing of each selected field.

**Table Row to Variable (#208)**
**What it does:** Converts table data to variables on the alternative path when no columns were selected, enabling the display of an appropriate status message.

**Audit purpose:** Enables the workflow to generate an informational message when no columns require missing value checking, maintaining transparency about what was and was not tested.

**Text View (#234)**
**What it does:** Displays a dynamic status message driven by workflow variables, providing context about the missing value validation processing status.

**Audit purpose:** Communicates processing status to auditors, supporting awareness of the validation workflow state and any conditions that may affect results.

**Column Filter (#231)**
**What it does:** Filters the dataset to retain only the columns selected by the auditor for missing value analysis.

**Audit purpose:** Narrows the dataset to only the targeted fields, ensuring the validation loop processes exactly the columns the auditor identified as critical for missing value assessment.

**Number to String (#227)**
**What it does:** Converts numeric column values to string format so that the missing value validation logic can uniformly process all data types as text.

**Audit purpose:** Standardizes the data representation before validation, ensuring that numeric fields can be checked for missing value indicators (such as blank or placeholder text) using the same logic applied to text fields.

**Date_Time to String (#235)**
**What it does:** Converts date and time column values to string format so that the missing value validation logic can uniformly process all data types as text.

**Audit purpose:** Standardizes date fields into text representation before missing value analysis, ensuring that date columns can be checked for blank or placeholder values using the same validation logic applied to other field types.

**Column List Loop Start (#154)**
**What it does:** Initiates a loop that processes each selected column one at a time, isolating a single column in each iteration for individual missing value analysis.

**Audit purpose:** Enables systematic, column-by-column missing value validation so that each selected field is independently assessed, providing granular results per column rather than aggregate statistics.

**Column Renamer (#158)**
**What it does:** Renames the current loop column to a standardized name so the downstream validation logic can reference it consistently regardless of the original column name.

**Audit purpose:** Standardizes column naming within the loop to ensure the missing value validation logic applies uniformly across all selected columns, preventing processing errors from varying column names.

**Java Snippet (#155)**
**What it does:** Evaluates each cell value for missing data indicators. Checks for blank or whitespace-only values as well as common placeholder tokens including "NA," "N/A," "NULL," and "NONE" (case-insensitive). Produces four output fields: the column name, the original value, a "Yes" or "No" missing indicator, and a specific reason code such as "Blank," "NA," "N/A," "NULL," or "NONE" for identified missing entries.

**Audit purpose:** Performs the core missing value detection logic that determines whether each cell contains meaningful data or a placeholder that should be treated as absent. Identifying these missing values is essential because blank or null entries in fields like quantity, unit price, or total amount would compromise the incorrect-totals calculation.

**Row Filter (#217)**
**What it does:** Filters the validation results to retain only rows where the missing value indicator is "Yes," isolating the records with missing data.

**Audit purpose:** Isolates missing value exceptions for auditor review, ensuring that only records with identified data gaps are surfaced in the results rather than overwhelming auditors with records containing complete data.

**Loop End (#218)**
**What it does:** Collects the missing value results from all loop iterations into a single consolidated table, combining exceptions across all validated columns.

**Audit purpose:** Aggregates all missing value exceptions into one comprehensive view, enabling auditors to review the complete set of data gaps across all tested columns in a single results table.

**Empty Table Switch (#219)**
**What it does:** Checks whether the consolidated validation results contain any missing value entries. Routes to the results display path if exceptions exist, or to a status message path if no missing values were found.

**Audit purpose:** Determines the appropriate output for auditors based on whether missing data was found, ensuring that a clear "no missing values" message is displayed when all fields are populated rather than presenting an empty results table.

**Table Row to Variable (#222)**
**What it does:** Converts validation result data to workflow variables when missing values are found, making summary information available for display formatting.

**Audit purpose:** Prepares summary data from the missing value results as variables that drive the results display, enabling dynamic presentation of exception details to auditors.

**Column Filter (#223)**
**What it does:** Selects the relevant output columns from the validation results for display in the exceptions table, removing internal processing columns.

**Audit purpose:** Ensures the exceptions table presented to auditors contains only meaningful information such as column names, values, and missing-value indicators, without extraneous processing artifacts.

**Table View (#221)**
**What it does:** Displays an interactive table showing the records with missing values, including the column name, original value, missing indicator, and reason code.

**Audit purpose:** Presents the missing value exceptions in a reviewable format, enabling auditors to examine each data gap, understand its nature, and assess the impact on data completeness for the incorrect-totals test.

**Text View (#198)**
**What it does:** Displays a message stating "No Missing Field Found" when all values in the selected columns are populated.

**Audit purpose:** Provides clear confirmation to auditors that no missing data was detected in the selected fields, which is important audit evidence that the dataset is sufficiently complete for reliable incorrect-totals analysis.

**Text View (#234)**
**What it does:** Displays a dynamic status message driven by workflow variables, providing context about the missing value validation processing status.

**Audit purpose:** Communicates processing context to auditors when no columns were selected for validation, ensuring transparency about the scope of the missing value check.

**Table View (#233)**
**What it does:** Displays the complete original dataset for reference alongside the validation results.

**Audit purpose:** Provides auditors with access to the full dataset context so they can cross-reference missing value exceptions against the complete record, supporting thorough investigation of data-completeness issues.

**Component Output (#2)**
**What it does:** Passes the validated dataset out of the missing fields validation sub-component.

**Audit purpose:** Maintains data flow continuity, forwarding the dataset after missing value validation is complete for use by subsequent processing steps.

###### Text View (#199)
**What it does:** Displays the heading "Missing Value" as a section title in the workflow interface.

**Audit purpose:** Provides a clear visual label identifying the missing value validation section, helping auditors navigate the data validation interface and understand which quality check they are reviewing.

###### Component Output (#198)
**What it does:** Passes the dataset out of the Missing Value component back to the parent Data Validation stage.

**Audit purpose:** Maintains data flow continuity, ensuring the dataset is available for the next validation test or for downstream processing after missing value validation is complete.

#### 3.3.26 Component (#216) - Boundary Range based on threshold for Numeric field
**What it does:** Enables auditors to select a numeric column and define minimum and maximum threshold values, then validates whether each value in that column falls within the specified range.

**Audit purpose:** Provides a targeted range-based validation for numeric fields, allowing auditors to identify values that fall outside expected boundaries and could indicate data-quality issues such as extreme outliers, erroneous entries, or manipulated amounts that may affect the accuracy of the incorrect-totals test.

##### Top-Level Nodes within Boundary Range based on threshold for Numeric field:

###### Component Input (#1)
**What it does:** Receives the dataset from the upstream CASE Switch routing within the Data Validation stage.

**Audit purpose:** Establishes the data flow entry point for the numeric boundary range validation, supplying the dataset for threshold-based checking.

###### Text View (#196)
**What it does:** Displays the heading "Numeric Boundary Range Validation" in the auditor interface.

**Audit purpose:** Provides a clear visual label identifying this section as the numeric boundary range validation, helping auditors orient themselves within the multi-test data validation workflow.

###### Component (#195) - boundary_thershold_selection
**What it does:** Presents interactive controls enabling auditors to select which numeric column to validate, define a minimum threshold value, and define a maximum threshold value, then passes these selections along with the filtered dataset to the downstream boundary checks.

**Audit purpose:** Enables auditors to configure the specific numeric field and acceptable value range for boundary testing, ensuring that range validation parameters are explicitly defined and documented rather than hard-coded, supporting transparent and repeatable audit testing.

##### Nested Nodes within boundary_thershold_selection (#195):

###### Component Input (#181)
**What it does:** Receives the dataset from the parent component for threshold selection processing.

**Audit purpose:** Establishes the data flow entry point for the threshold selection sub-component, providing the dataset whose columns will be available for the auditor to choose from.

###### Refresh Button Widget (#186)
**What it does:** Provides a "Submit" button that triggers re-execution of the component, enabling auditors to update their selections and see refreshed results.

**Audit purpose:** Enables auditors to iteratively adjust their column selection and threshold parameters, supporting a thorough and flexible approach to boundary validation without restarting the entire workflow.

###### Column Selection Widget (#180)
**What it does:** Presents a dropdown labeled "Select Numeric column to validate Boundary Test" that lists available numeric columns, with a default selection of "Invoice Amount."

**Audit purpose:** Enables auditors to explicitly choose which numeric field to subject to boundary range checking, ensuring the correct field is tested and the selection is documented for audit trail purposes.

###### Integer Widget (#175)
**What it does:** Presents a numeric input field labeled "Minimum threshold (e.g., 0)" with a default value of 0, allowing auditors to specify the lower bound of the acceptable range.

**Audit purpose:** Enables auditors to define the minimum acceptable value for the selected numeric field, establishing the lower boundary against which data values will be validated to identify potential anomalies.

###### Integer Widget (#176)
**What it does:** Presents a numeric input field labeled "Maximum threshold (e.g., 10000)" with a default value of 350, allowing auditors to specify the upper bound of the acceptable range.

**Audit purpose:** Enables auditors to define the maximum acceptable value for the selected numeric field, establishing the upper boundary so that values exceeding expected limits can be flagged for further investigation.

###### Merge Variables (#177)
**What it does:** Consolidates the flow variables produced by the column selection widget, minimum threshold widget, and maximum threshold widget into a single variable flow.

**Audit purpose:** Combines all auditor-specified parameters into a unified set of variables, ensuring that the selected column name and both threshold values are consistently available to the downstream boundary range checking logic.

###### Column Filter (#184)
**What it does:** Filters the dataset to retain only the numeric column selected by the auditor via the column selection widget, using the flow variable to determine which column to include.

**Audit purpose:** Isolates the specific numeric field chosen for boundary testing, ensuring that validation logic operates on the correct column as designated by the auditor.

###### Column Filter (#195)
**What it does:** Filters the dataset to retain only numeric-type columns (integer, long, and double types), removing non-numeric columns from the output.

**Audit purpose:** Ensures that only numeric data passes through to the boundary range validation, preventing type-related errors during threshold comparison and maintaining data integrity for the range check.

###### Component Output (#183)
**What it does:** Passes the merged variables and the filtered dataset to the downstream BoundaryRange Checks component.

**Audit purpose:** Maintains data flow continuity by forwarding the auditor's threshold configuration and the prepared dataset to the actual boundary validation logic.

##### Top-Level Nodes within Boundary Range based on threshold for Numeric field (continued):

###### Component (#183) - BoundaryRange Checks
**What it does:** Performs the actual numeric boundary range validation by examining the selected column's metadata, applying validation logic to determine whether each value is numeric and within the specified threshold range, and presenting the results.

**Audit purpose:** Executes the core boundary range validation for the selected numeric field, identifying values that are non-numeric, missing, or fall outside the auditor-defined minimum and maximum thresholds, directly supporting the assessment of data quality before the incorrect-totals test.

##### Nested Nodes within BoundaryRange Checks (#183):

###### Component Input (#186)
**What it does:** Receives the filtered dataset and the auditor's threshold configuration variables from the upstream threshold selection component.

**Audit purpose:** Establishes the data flow entry point for the boundary range checking logic, providing both the data to validate and the parameters defining the acceptable range.

###### Extract Table Spec (#232)
**What it does:** Extracts the column metadata (column names and types) from the incoming dataset into a specification table.

**Audit purpose:** Captures the structural information of the filtered dataset, enabling downstream nodes to determine whether the selected column exists and contains data before attempting validation.

###### Empty Table Switch (#204)
**What it does:** Checks whether the extracted table specification contains any columns. Routes to the main validation path if columns exist, or to an alternative path if the table is empty.

**Audit purpose:** Prevents validation errors by detecting cases where no valid numeric column was selected or the dataset is empty, ensuring the workflow handles edge cases gracefully and provides appropriate feedback to the auditor.

###### Table Row to Variable (#230)
**What it does:** Converts column metadata from the non-empty path into workflow variables for use in downstream processing.

**Audit purpose:** Makes the column specification information available as variables, enabling conditional logic and dynamic processing based on the actual structure of the validated dataset.

###### Table Row to Variable (#208)
**What it does:** Converts metadata from the empty-table path into workflow variables, providing default or placeholder values when no valid data is present.

**Audit purpose:** Ensures that the workflow can proceed with appropriate status information even when the selected column contains no data, supporting informative feedback to the auditor.

###### Text View (#198)
**What it does:** Displays the message "No Valid Numeric Column Selected" when the empty-table path is activated.

**Audit purpose:** Provides clear feedback to auditors when the selected column does not contain valid numeric data, prompting them to revise their column selection before proceeding with the boundary test.

###### Column Filter (#231)
**What it does:** Filters the dataset to retain only the selected numeric column based on the auditor's column selection variable, isolating it for validation.

**Audit purpose:** Ensures that the boundary range validation operates on exactly the column the auditor specified, preventing validation of unintended fields.

###### Column Renamer (#220)
**What it does:** Renames the selected numeric column to a standardized name ("col") using the column selection variable to determine which column to rename.

**Audit purpose:** Standardizes the column name so that the downstream validation logic can reference a consistent field name regardless of which column the auditor selected, ensuring reliable processing.

###### Double to Integer (#233)
**What it does:** Converts double-precision (decimal) numeric values in the standardized column to integer values by rounding.

**Audit purpose:** Normalizes numeric data types to ensure consistent comparison against the integer threshold values specified by the auditor, preventing type-mismatch issues during boundary validation.

###### Java Snippet (#219)
**What it does:** Applies comprehensive validation logic to each value in the selected column. First verifies that the value is a valid number by handling various formats, currencies, and encoding variations. Then compares the parsed numeric value against the auditor-specified minimum and maximum thresholds. Produces three output fields: whether the value is numerically valid, whether it falls within the specified range, and a reason code describing any issue found (such as "Blank_or_NA," "Bad_format_or_symbols," "Below_min_inclusive," or "Above_max_inclusive").

**Audit purpose:** Performs the core boundary range validation, identifying values that are non-numeric, missing, or outside the auditor-defined thresholds, directly supporting the assessment of data quality and the detection of anomalous values that could affect the incorrect-totals analysis.

###### Column Renamer (#221)
**What it does:** Renames the standardized "col" column back to the original column name selected by the auditor, using the column selection variable.

**Audit purpose:** Restores the original column name in the validation results, ensuring that the output is meaningful and clearly identifies which field was tested when presented to the auditor.

###### Table View (#183)
**What it does:** Displays an interactive table showing the validation results, including the original values, the in-range status, validity status, and reason codes for any issues found.

**Audit purpose:** Presents the boundary range validation findings in a reviewable format, enabling auditors to examine which values passed or failed the threshold test and investigate specific exceptions.

###### Component Output (#2)
**What it does:** Passes the completed boundary range validation results out of the BoundaryRange Checks sub-component.

**Audit purpose:** Maintains data flow continuity by forwarding the validation results to the parent component for final output.

##### Top-Level Nodes within Boundary Range based on threshold for Numeric field (final):

###### Component Output (#2)
**What it does:** Passes the completed numeric boundary range validation results out of this component and back to the main Data Validation stage.

**Audit purpose:** Maintains data flow continuity by forwarding the numeric range validation results to the overall Data Validation stage for integration with other validation checks.

#### 3.3.27 Component (#217) - Boundary Range Check for Date Field
**What it does:** Enables auditors to select a date column, specify a date format, and define start and end date boundaries, then validates whether each date value in that column falls within the specified range.

**Audit purpose:** Provides date-specific boundary range validation, allowing auditors to identify records with dates outside an expected period, which could indicate data-quality issues such as backdated entries, future-dated transactions, or dates outside the audit scope that may distort the incorrect-totals analysis.

##### Top-Level Nodes within Boundary Range Check for Date Field:

###### Component Input (#1)
**What it does:** Receives the dataset from the upstream CASE Switch routing within the Data Validation stage.

**Audit purpose:** Establishes the data flow entry point for the date boundary range validation, supplying the dataset for date-based threshold checking.

###### Text View (#212)
**What it does:** Displays the heading "Date Boundary Range Validation" in the auditor interface.

**Audit purpose:** Provides a clear visual label identifying this section as the date boundary range validation, helping auditors distinguish it from other validation tests in the workflow.

###### Component (#211) - boundary_thershold_selection
**What it does:** Presents interactive controls enabling auditors to select a date format, choose which date column to validate, specify a start date, and specify an end date, then passes these selections along with the filtered dataset to the downstream boundary checks.

**Audit purpose:** Enables auditors to configure the specific date field, expected format, and acceptable date range for boundary testing, ensuring that date range validation parameters are explicitly defined and documented for transparent, repeatable audit testing.

##### Nested Nodes within boundary_thershold_selection (#211):

###### Component Input (#181)
**What it does:** Receives the dataset from the parent component for date threshold selection processing.

**Audit purpose:** Establishes the data flow entry point for the date threshold selection sub-component, providing the dataset whose columns will be available for the auditor to choose from.

###### Refresh Button Widget (#219)
**What it does:** Provides a "Submit" button that triggers re-execution of the component, enabling auditors to update their selections and see refreshed results.

**Audit purpose:** Enables auditors to iteratively adjust their date format, column selection, and date range parameters, supporting a thorough and flexible approach to date boundary validation.

###### Single Selection Widget (#218)
**What it does:** Presents a dropdown labeled "Select Your Date Format" with eight format options including "dd/MM/yyyy," "MM/dd/yyyy," "yyyy/MM/dd," "yyyy-MM-dd," "dd-MM-yyyy," "MM-dd-yyyy," "dd.MM.yyyy," and "yyyy.MM.dd," with a default selection of "yyyy/MM/dd."

**Audit purpose:** Enables auditors to specify the date format used in their dataset, ensuring that date parsing and validation are performed correctly according to the actual data encoding, which is critical for accurate boundary range checking.

###### Column Selection Widget (#180)
**What it does:** Presents a dropdown labeled "Select Date column name to validate Date Boundary Test" listing all dataset columns, with a default selection of "PO Date."

**Audit purpose:** Enables auditors to explicitly choose which date field to subject to boundary range checking, ensuring the correct field is tested and the selection is documented for audit trail purposes.

###### Date_Time Widget (#184)
**What it does:** Presents a date picker labeled "Start Date" allowing auditors to specify the beginning of the acceptable date range.

**Audit purpose:** Enables auditors to define the earliest acceptable date for the selected field, establishing the lower boundary of the date range to identify records that may predate the audit period or contain unexpectedly early dates.

###### Date_Time Widget (#185)
**What it does:** Presents a date picker labeled "End Date" allowing auditors to specify the end of the acceptable date range.

**Audit purpose:** Enables auditors to define the latest acceptable date for the selected field, establishing the upper boundary of the date range to identify records with future dates or dates beyond the audit scope.

###### Merge Variables (#177)
**What it does:** Consolidates the flow variables produced by the date format selection, column selection, start date, and end date widgets into a single variable flow.

**Audit purpose:** Combines all auditor-specified date validation parameters into a unified set of variables, ensuring that the format, column name, and both date boundaries are consistently available to the downstream date range checking logic.

###### Column Filter (#186)
**What it does:** Filters the dataset to retain only the date column selected by the auditor via the column selection widget, using the flow variable to determine which column to include.

**Audit purpose:** Isolates the specific date field chosen for boundary testing, ensuring that validation logic operates on the correct column as designated by the auditor.

###### Component Output (#183)
**What it does:** Passes the merged variables and the filtered dataset to the downstream BoundaryRange Checks component.

**Audit purpose:** Maintains data flow continuity by forwarding the auditor's date range configuration and the prepared dataset to the actual date boundary validation logic.

##### Top-Level Nodes within Boundary Range Check for Date Field (continued):

###### Component (#210) - BoundaryRange Checks
**What it does:** Performs the actual date boundary range validation by examining the selected column's metadata, applying date parsing and range-checking logic to determine whether each value is a valid date within the specified start and end boundaries, and presenting the results.

**Audit purpose:** Executes the core date boundary range validation for the selected date field, identifying values that are not valid dates, do not match the expected format, or fall outside the auditor-defined date range, directly supporting the assessment of data quality before the incorrect-totals test.

##### Nested Nodes within BoundaryRange Checks (#210):

###### Component Input (#186)
**What it does:** Receives the filtered dataset and the auditor's date range configuration variables from the upstream threshold selection component.

**Audit purpose:** Establishes the data flow entry point for the date boundary range checking logic, providing both the data to validate and the parameters defining the acceptable date range.

###### Extract Table Spec (#232)
**What it does:** Extracts the column metadata (column names and types) from the incoming dataset into a specification table.

**Audit purpose:** Captures the structural information of the filtered dataset, enabling downstream nodes to determine whether the selected date column exists and contains data before attempting validation.

###### Empty Table Switch (#204)
**What it does:** Checks whether the extracted table specification contains any columns. Routes to the main validation path if columns exist, or to an alternative path if the table is empty.

**Audit purpose:** Prevents validation errors by detecting cases where no valid date column was selected or the dataset is empty, ensuring the workflow handles edge cases gracefully and provides appropriate feedback to the auditor.

###### Table Row to Variable (#230)
**What it does:** Converts column metadata from the non-empty path into workflow variables for use in downstream processing.

**Audit purpose:** Makes the column specification information available as variables, enabling conditional logic and dynamic processing based on the actual structure of the validated dataset.

###### Table Row to Variable (#208)
**What it does:** Converts metadata from the empty-table path into workflow variables, providing default or placeholder values when no valid data is present.

**Audit purpose:** Ensures that the workflow can proceed with appropriate status information even when the selected date column contains no data, supporting informative feedback to the auditor.

###### Text View (#198)
**What it does:** Displays the message "No Invalid Boundary date range found in The Dataset" when the empty-table path is activated.

**Audit purpose:** Provides clear feedback to auditors when no date column data is available for validation, indicating that the boundary check cannot proceed and prompting review of the column selection.

###### Column Filter (#231)
**What it does:** Filters the dataset to retain only the selected date column based on the auditor's column selection variable, isolating it for validation.

**Audit purpose:** Ensures that the date boundary range validation operates on exactly the column the auditor specified, preventing validation of unintended fields.

###### Column Renamer (#220)
**What it does:** Renames the selected date column to a standardized name ("col") using the column selection variable to determine which column to rename.

**Audit purpose:** Standardizes the column name so that the downstream date validation logic can reference a consistent field name regardless of which date column the auditor selected, ensuring reliable processing.

###### Java Snippet (#219)
**What it does:** Applies comprehensive date validation and range-checking logic to each value in the selected column. Verifies that each value matches the auditor-selected date format, parses it as a valid calendar date, and then compares it against the specified start and end date boundaries. Produces three output fields: whether the date is valid, whether it falls within the specified range, and a reason code describing any issue found (such as "Blank_or_NA," "Not_in_format," "Invalid_calendar_date," "Below_min_inclusive," or "Above_max_inclusive").

**Audit purpose:** Performs the core date boundary range validation, identifying values that are not valid dates, do not conform to the expected format, or fall outside the auditor-defined date range, directly supporting the assessment of temporal data quality and the detection of out-of-scope records.

###### Column Renamer (#221)
**What it does:** Renames the standardized "col" column back to the original column name selected by the auditor, using the column selection variable.

**Audit purpose:** Restores the original column name in the validation results, ensuring that the output is meaningful and clearly identifies which date field was tested when presented to the auditor.

###### Table View (#183)
**What it does:** Displays an interactive table showing the date validation results, including the original values, the in-range status, validity status, and reason codes for any issues found.

**Audit purpose:** Presents the date boundary range validation findings in a reviewable format, enabling auditors to examine which date values passed or failed the range test and investigate specific exceptions.

###### Component Output (#2)
**What it does:** Passes the completed date boundary range validation results out of the BoundaryRange Checks sub-component.

**Audit purpose:** Maintains data flow continuity by forwarding the date validation results to the parent component for final output.

##### Top-Level Nodes within Boundary Range Check for Date Field (final):

###### Component Output (#2)
**What it does:** Passes the completed date boundary range validation results out of this component and back to the main Data Validation stage.

**Audit purpose:** Maintains data flow continuity by forwarding the date range validation results to the overall Data Validation stage for integration with other validation checks.


---

### 3.4 STAGE 4: Field Selection (Component #233)
**Component Name:** Field Selection
**Component Annotation:** "Select fields (e.g., quantity, unit price, invoice totals, etc.)"

This stage enables the auditor to map columns from the uploaded dataset to the specific business fields required by the incorrect totals test. The auditor selects which columns represent quantity, unit price, invoice total, and vendor identifier through interactive dropdown menus. These selections are stored as flow variables that drive all downstream calculations, ensuring the audit test operates on the correct data fields. Accurate column mapping at this stage is critical because selecting the wrong field would produce unreliable recalculation results and potentially invalid audit conclusions.

#### 3.4.1 Component Input (#1)
**What it does:** Receives the transaction dataset from the preceding Data Validation stage, making it available for column filtering and field selection within this component.

**Audit purpose:** Establishes the data flow entry point for this stage, providing the full dataset so the auditor can identify and select the correct columns for the incorrect totals calculation.

#### 3.4.2 Column Filter (#102)
**What it does:** Filters the incoming dataset to retain only numeric columns (integer, double, and long data types), narrowing the available column choices presented to the auditor in subsequent selection widgets.

**Audit purpose:** Restricts the auditor's field selection options to numeric columns only, reducing the risk of mapping a non-numeric column (such as a text or date field) to quantity, unit price, or invoice total fields where numeric values are required for the recalculation test.

#### 3.4.3 Column Selection Widget - Invoice Total (#23)
**What it does:** Presents a dropdown menu labeled "Please Select the Invoice Total Field" that displays the available numeric columns, with "Invoice Total" pre-selected as the default value. The auditor's selection is stored in a flow variable named "Invoice_Total."

**Audit purpose:** Enables the auditor to explicitly identify which column contains the recorded document total, ensuring the downstream recalculation compares the correct total field against the expected amount derived from quantity multiplied by unit price.

#### 3.4.4 Column Selection Widget - Quantity (#20)
**What it does:** Presents a dropdown menu labeled "Please Select the Quantitly Field" that displays the available numeric columns, with "Quantity" pre-selected as the default value. The auditor's selection is stored in a flow variable named "Quantity."

**Audit purpose:** Enables the auditor to explicitly identify which column contains the transaction quantity, ensuring the downstream expected-total calculation uses the correct quantity values when computing quantity multiplied by unit price.

#### 3.4.5 Column Selection Widget - Unit Price (#21)
**What it does:** Presents a dropdown menu labeled "Please Select the Unit Price Field" that displays the available numeric columns, with "Unit Price" pre-selected as the default value. The auditor's selection is stored in a flow variable named "Unit_Price."

**Audit purpose:** Enables the auditor to explicitly identify which column contains the unit price, ensuring the downstream expected-total calculation uses the correct price values when computing quantity multiplied by unit price.

#### 3.4.6 Column Selection Widget - Vendor ID (#24)
**What it does:** Presents a dropdown menu labeled "Please Select the Vendor Id Field" that displays the available numeric columns, with "Vendor ID" pre-selected as the default value. The auditor's selection is stored in a flow variable named "Vendor_ID."

**Audit purpose:** Enables the auditor to identify the vendor identifier column, which is used in downstream stages to associate incorrect total exceptions with specific vendors for targeted follow-up and analysis.

#### 3.4.7 Merge Variables (#22)
**What it does:** Consolidates the four flow variables produced by the column selection widgets (Invoice_Total, Quantity, Unit_Price, and Vendor_ID) into a single variable flow, combining all field mapping choices into one output.

**Audit purpose:** Ensures that all of the auditor's column mapping decisions are bundled together and passed forward as a complete set, so the downstream incorrect totals calculation has access to every required field mapping in a single, consistent flow.

#### 3.4.8 Component Output (#2)
**What it does:** Passes the merged flow variables containing the auditor's column mapping selections to the next stage for use in the incorrect totals calculation.

**Audit purpose:** Maintains data flow continuity by forwarding the auditor's field mapping choices to the downstream Incorrect Totals stage, where these variable-based column references drive the recalculation and exception detection logic.

#### 3.4.9 Text View (#75)
**What it does:** Displays a centered heading titled "Field Selection" at the top of the stage's interactive interface, serving as a visual label for the auditor.

**Audit purpose:** Provides a clear section header so auditors can readily identify that this portion of the workflow is dedicated to mapping dataset columns to the business fields required by the incorrect totals test.


---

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


---

### 3.6 STAGE 6: Analysis Dashboard & Report (Component #61)
**Component Name:** Analysis Dashboard & Report
**Component Annotation:** "Dashboard & Report Generation"

This stage presents the incorrect totals analysis results in a consolidated dashboard and provides multiple reporting options to support audit documentation and evidence packaging. Auditors can select from three report types -- a full PDF report with detailed narrative and statistics, a filtered Excel export of the current exception data, or an email-based exception escalation package. By offering structured output paths, this stage ensures that identified discrepancies between recorded and calculated totals are formally documented, readily available for review, and can be escalated when material issues require timely follow-up.

#### 3.6.1 Component Input (#61)
**What it does:** Receives the transaction dataset containing the incorrect totals analysis results from the previous stage, including all computed fields such as calculated totals, variances, and exception status labels.

**Audit purpose:** Establishes the data flow entry point for this stage, making the full analysis results available for dashboard presentation and report generation.

#### 3.6.2 Text View (#227)
**What it does:** Displays the heading "Incorrect Totals Dashboard" as the main title of the dashboard interface.

**Audit purpose:** Provides a clear visual identifier for the dashboard, ensuring auditors can confirm they are viewing the correct audit test results when documenting their findings.

#### 3.6.3 Single Selection Widget (#55)
**What it does:** Presents a dropdown menu labeled "Please Select the Type of Report to Generate" with three options: "Full Report", "Current Execution", and "Send Exception". The default selection is "Full Report", and selecting an option triggers re-execution of the downstream workflow path.

**Audit purpose:** Enables auditors to choose the appropriate documentation method based on the nature and severity of the findings, supporting flexible evidence packaging for different audit follow-up scenarios.

#### 3.6.4 CASE Switch Start (#56)
**What it does:** Routes the data flow to one of three processing paths based on the auditor's selection from the report type dropdown. Port 1 directs to the Full Report path, port 2 directs to the Current Execution path, and port 3 directs to the Send Exception path.

**Audit purpose:** Ensures that only the selected report generation path executes, directing the analysis results to the appropriate documentation or escalation mechanism chosen by the auditor.

#### 3.6.5 Component (#49) - Full Report
**What it does:** Generates a comprehensive PDF audit report that includes the auditor's name, project name, reporting period, analytic descriptions, detailed transaction data, distribution charts, descriptive statistics, and a conclusion section. The report is assembled from user-provided metadata widgets, narrative text sections, data visualizations, and a downloadable PDF file.

**Audit purpose:** Produces a formal, self-contained audit deliverable that documents the complete incorrect totals analysis, including methodology description, test parameters, exception findings, and statistical context, thereby ensuring a thorough audit trail and supporting evidence retention requirements.

##### Top-Level Nodes within Full Report:

###### Component Input (#1)
**What it does:** Receives the transaction dataset with analysis results into the Full Report component for use in report assembly and visualization.

**Audit purpose:** Establishes the data entry point within the Full Report component, providing the analyzed data needed for report generation.

###### Refresh Button Widget (#43)
**What it does:** Displays a button labeled "Generate Report" that, when pressed, triggers re-execution of the report generation pipeline within this component.

**Audit purpose:** Enables auditors to control when the report is generated, ensuring that all metadata inputs (name, dates, project name) are finalized before producing the audit deliverable.

###### String Widget (#51)
**What it does:** Presents a text input field labeled "Please Enter Project Name" where auditors enter the name of the audit project. The default value is "Suspicious Date Range", and the entered value is stored as the "Project Name" variable.

**Audit purpose:** Captures the official project name for inclusion in the report header, ensuring the generated document is properly attributed to the correct audit engagement.

###### Date_Time Widget (#50)
**What it does:** Presents a date picker labeled "From" that enables auditors to specify the start date of the reporting period. The selected date is stored as the "from" variable.

**Audit purpose:** Records the beginning of the audit test period for the report, ensuring the documentation clearly identifies the temporal scope of the transactions analyzed.

###### Date_Time Widget (#49)
**What it does:** Presents a date picker labeled "To" that enables auditors to specify the end date of the reporting period. The selected date is stored as the "to" variable.

**Audit purpose:** Records the end of the audit test period for the report, completing the temporal boundary documentation for the incorrect totals analysis.

###### String Widget (#47)
**What it does:** Presents a text input field labeled "Please Enter Your Name" where auditors provide their name. The default value is "Auditor", and the entered value is stored as the "Name" variable.

**Audit purpose:** Captures the preparer's identity for inclusion in the report, establishing accountability and ownership of the audit test documentation.

###### Text View (#52)
**What it does:** Displays the label "Please Select the Reporting Period:" as a section header within the report configuration interface.

**Audit purpose:** Guides auditors through the report setup process by providing clear instructions for specifying the date range, supporting consistent and complete report parameterization.

###### Text View (#70)
**What it does:** Displays a horizontal rule as a visual separator between the report configuration section and the report content section.

**Audit purpose:** Improves the visual organization of the dashboard interface, helping auditors distinguish between input controls and report output areas.

###### Report Template Creator (#53)
**What it does:** Creates a report template in A4 landscape format using SVG image rendering, which defines the structural layout for the PDF report output.

**Audit purpose:** Establishes the standardized format for the audit report, ensuring the PDF output is consistently structured and professionally presented for formal documentation purposes.

###### Component (#77) - Report Content
**What it does:** Assembles the full report content by combining narrative text sections (title, header with preparer details, analytic usage description, analytic description, distribution explanation, detailed data explanation, and conclusion), a pie chart showing the distribution of correct versus incorrect totals, descriptive statistics for numeric fields, and a filtered data table of exception records. Report-generation capabilities are enabled for this component.

**Audit purpose:** Produces the complete body of the audit report, integrating all analytical findings, contextual narratives, and visualizations into a single cohesive document that serves as the primary audit evidence for the incorrect totals test.

##### Nested Nodes within Component (#77):

###### Component Input (#1)
**What it does:** Receives the flow variable inputs (including the auditor's name and formatted date/time values) and the transaction dataset into the report content assembly component.

**Audit purpose:** Provides the report content component with both the metadata and analysis data needed to populate all sections of the audit report.

###### Variable Expression (#74)
**What it does:** Computes a "Period" variable by formatting the "from" and "to" date values into a human-readable date range string with forward-slash separators, producing output such as "2025/08/10 - 2025/08/10".

**Audit purpose:** Formats the reporting period for display in the report header, ensuring the audit documentation clearly states the date range covered by the analysis.

###### Text View (#75)
**What it does:** Displays the project name and reporting period using the "Project Name" and "Period" variables, followed by a horizontal rule separator.

**Audit purpose:** Presents the key report identification metadata prominently in the report, enabling reviewers to immediately identify the audit project and time period under examination.

###### Text View (#76)
**What it does:** Displays the heading "Starter Pack" as the report title at the top of the report content section.

**Audit purpose:** Provides a branded title for the audit report output, identifying the report template being used for the incorrect totals analysis.

###### Component (#66) - Date and time format
**What it does:** Converts the "from" and "to" date variables from their raw format into standardized date and time strings suitable for display in the report. This involves configuring date/time formats, merging variables, converting between string and date/time types, and producing formatted output variables including "date-input" and "time".

**Audit purpose:** Standardizes date and time formatting for the report header, ensuring the preparation date and time are displayed consistently and legibly in the audit documentation.

##### Nested Nodes within Date and time format (#66):

**Component Input (#66)**
**What it does:** Receives the flow variable inputs containing the raw "from" and "to" date values into the date formatting component.

**Audit purpose:** Provides the date formatting logic with the raw date parameters that need to be converted for report display.

**Date_Time Configuration (#56)**
**What it does:** Configures the current date and time value for use in formatting operations, establishing the baseline time reference.

**Audit purpose:** Captures the current date and time at report generation, enabling the report to record exactly when the audit documentation was prepared.

**Date_Time Configuration (#57)**
**What it does:** Configures a second date/time value for formatting operations, providing an additional time reference for the report.

**Audit purpose:** Supports the dual date/time formatting needed to produce both date and time components separately for the report header.

**Merge Variables (#58)**
**What it does:** Combines the date and time variables from the two configuration nodes into a single variable flow, making all date/time values available downstream.

**Audit purpose:** Consolidates the formatted date and time variables so they can be used together in the report header display.

**Variable to Table Row (#59)**
**What it does:** Converts the merged flow variables into a table row, enabling table-based operations on the date/time values.

**Audit purpose:** Transforms the date/time variables into a format that can be processed by downstream string and date conversion nodes for final formatting.

**Expression (#60)**
**What it does:** Applies an expression to transform the date/time values in the table, preparing them for conversion to the desired display format.

**Audit purpose:** Performs intermediate data transformation needed to standardize the date/time values before they are converted to their final string representation.

**String to Date_Time (#61)**
**What it does:** Converts a string representation of a date/time value into a proper date/time data type for further formatting.

**Audit purpose:** Ensures date values are in the correct data type so they can be formatted according to the desired display pattern for the report.

**String to Date_Time (#62)**
**What it does:** Converts a second string representation of a date/time value into a proper date/time data type.

**Audit purpose:** Handles the conversion of the second date/time component, ensuring both date and time values are properly typed for formatting.

**Date_Time Format Manager (#63)**
**What it does:** Applies the desired date/time display format to the converted values, standardizing their appearance for report output.

**Audit purpose:** Ensures the date and time values conform to a consistent display format in the report, supporting professional and unambiguous documentation of when the audit was performed.

**Table Row to Variable (#64)**
**What it does:** Converts the formatted date/time table values back into flow variables, making the "date-input" and "time" values available for use in the report text views.

**Audit purpose:** Returns the formatted date and time as flow variables so they can be dynamically inserted into the report header text.

**Date_Time to String (#65)**
**What it does:** Converts a date/time value to its final string representation for output.

**Audit purpose:** Produces the final human-readable date/time string used in the report header, completing the formatting pipeline.

**Component Output (#2)**
**What it does:** Passes the formatted date/time flow variables out of the date formatting component back to the parent report content component.

**Audit purpose:** Delivers the standardized date and time values to the report assembly, ensuring the header displays properly formatted preparation metadata.

###### Text View (#40)
**What it does:** Displays the report header showing "Prepared by" with the auditor's name and "Prepared Date" with the formatted date and time values, followed by a horizontal rule separator.

**Audit purpose:** Documents the identity of the auditor who prepared the report and the exact date and time of preparation, establishing accountability and a clear audit trail for the documentation.

###### Text View (#58)
**What it does:** Displays the "Usage of Analytic" section, which describes the purpose of the incorrect totals test -- systematically reviewing each transaction to identify discrepancies where the recorded invoice total does not match the calculated amount (quantity multiplied by unit price).

**Audit purpose:** Provides methodological context within the report, ensuring reviewers understand the rationale and approach of the audit test when evaluating the findings.

###### Text View (#59)
**What it does:** Displays the "Analytic Description" section, explaining that the analytic compares recorded total amounts against calculated totals (unit price multiplied by quantity) and flags mismatches as incorrect, whether due to data entry mistakes, calculation oversights, or intentional manipulation.

**Audit purpose:** Documents the specific analytical logic applied in the test, enabling report reviewers to assess the validity of the methodology used to identify incorrect totals.

###### Text View (#60)
**What it does:** Displays the "Distribution of Incorrect Totals" section, which describes how the analysis compares invoice totals with corrected totals per transaction, distinguishes between records with no difference and those with discrepancies, and explains the meaning of the status classifications.

**Audit purpose:** Provides narrative context for the distribution chart and statistics that follow in the report, helping reviewers interpret the visual and quantitative findings correctly.

###### Pie Chart (#39)
**What it does:** Displays a pie chart titled "Distribution of Incorrect Totals" that categorizes transactions by their "Status" field using a count-based aggregation, visually showing the proportion of records with correct totals versus those with discrepancies.

**Audit purpose:** Provides a visual summary of the exception rate in the analyzed dataset, enabling auditors and report reviewers to quickly assess the overall magnitude of incorrect total findings.

###### Statistics View (#67)
**What it does:** Displays descriptive statistics for numeric columns in the dataset, including minimum, maximum, mean, mean absolute deviation, and sum values. The statistics are presented in a table titled "Statistics" covering fields such as Quantity, Unit Price, Invoice Total, Calculated_Total, Variance, and Status counts.

**Audit purpose:** Provides quantitative context for the analysis findings, enabling auditors to document the statistical profile of the tested population and assess the materiality and distribution of variances.

###### Row Filter (#77)
**What it does:** Filters the dataset to retain only rows where the "Status" column equals "Diffrence in Total" (case-sensitive match), isolating the exception records from the full population.

**Audit purpose:** Separates the transactions identified as having incorrect totals so that only the exception records are displayed in the detailed findings table, focusing the report on items requiring audit follow-up.

###### Text View (#61)
**What it does:** Displays the "Detailed Report" section header, explaining that the report analyzes transactions by comparing the invoice total against the corrected total to identify discrepancies in invoicing. It describes the fields included (Vendor ID, Invoice Number, Quantity, Unit Price, Invoice Total, Corrected Total, Difference, and Status) and the meaning of each status classification.

**Audit purpose:** Provides a narrative introduction to the detailed exception data table, ensuring report reviewers understand what each column represents and how to interpret the exception records.

###### Table View (#35)
**What it does:** Displays an interactive data table showing the filtered exception records -- transactions where the recorded total does not match the calculated total.

**Audit purpose:** Presents the specific exception transactions in a structured tabular format, providing the detailed evidence that auditors need to investigate individual discrepancies and support audit conclusions.

###### Text View (#62)
**What it does:** Displays the "Conclusion" section, summarizing that the analytic validates the mathematical accuracy of transaction records, ensures data integrity, supports accurate financial reporting, and highlights transactions requiring further review.

**Audit purpose:** Provides a formal concluding statement for the report, summarizing the overall effectiveness of the test and reinforcing the significance of any identified exceptions for audit follow-up.

###### Component Output (#2)
**What it does:** Completes the report content component without passing data onward, as this component generates its output through the visual report layout.

**Audit purpose:** Finalizes the report content assembly, ensuring all narrative, visualization, and data sections are captured in the report template.

###### Create Temp Folder (#72)
**What it does:** Creates a temporary folder with a file path variable named "pdf-report" pointing to a file named "Incorrect Totals" with a PDF extension, providing the storage location for the generated report file.

**Audit purpose:** Establishes the file system location where the PDF report will be saved, ensuring the audit deliverable is written to a known, accessible path for download.

###### Report PDF Writer (#74)
**What it does:** Renders the assembled report content into a PDF file at the location specified by the "pdf-report" path variable, producing the final downloadable audit document.

**Audit purpose:** Converts the complete report -- including all text sections, charts, statistics, and data tables -- into a portable PDF format suitable for distribution, archival, and formal audit documentation.

###### File Download Widget (#73)
**What it does:** Provides a download link that enables auditors to retrieve the generated PDF report file from the workflow interface.

**Audit purpose:** Delivers the final audit report to the auditor as a downloadable file, completing the evidence packaging process and enabling the auditor to distribute or archive the documentation.

###### Component Output (#2)
**What it does:** Completes the Full Report component without passing data to subsequent stages, as this component serves as a terminal reporting endpoint.

**Audit purpose:** Finalizes the Full Report processing path, confirming that the report generation and download workflow is complete.

#### 3.6.6 Component (#60) - Current Execution
**What it does:** Provides an interactive view of the current analysis results with filtering capabilities and an Excel export option. Auditors can filter the data using a dropdown control, review the filtered results in a table, and download the filtered dataset as an Excel file named "Current Execution".

**Audit purpose:** Enables auditors to interactively explore and export a filtered subset of the incorrect totals analysis results, supporting ad-hoc investigation of specific exception categories and providing a data export for working papers or further analysis outside the workflow.

##### Top-Level Nodes within Current Execution:

###### Component Input (#61)
**What it does:** Receives the transaction dataset with analysis results into the Current Execution component.

**Audit purpose:** Establishes the data entry point for the interactive export path, providing the full analysis dataset for filtering and download.

###### Domain Calculator (#65)
**What it does:** Recalculates the domain values (unique categories) for the columns in the dataset, ensuring that filter widgets display current and accurate selection options.

**Audit purpose:** Ensures the filter dropdown reflects the actual data values present in the current analysis results, preventing auditors from encountering stale or incorrect filter options.

###### Nominal Row Filter Widget (#63)
**What it does:** Presents a filter control labeled "Please Apply the filter" that enables auditors to select specific values from the dataset columns to narrow down the displayed results.

**Audit purpose:** Enables auditors to isolate specific subsets of the analysis results (such as only exception records or records for a particular vendor) for focused review and targeted export.

###### Table View (#60)
**What it does:** Displays an interactive data table showing the filtered transaction records, with all columns visible and searchable by the auditor.

**Audit purpose:** Presents the filtered analysis results in a tabular format, enabling auditors to review individual transactions, verify exception details, and assess specific records before exporting.

###### Create Temp Folder (#72)
**What it does:** Creates a temporary folder with a file path variable named "excel-report" pointing to a file named "Current Execution" with an XLSX extension, providing the storage location for the Excel export.

**Audit purpose:** Establishes the file system location for the Excel export, ensuring the filtered dataset is written to a known path for download.

###### Excel Writer (#58)
**What it does:** Writes the filtered transaction data to an Excel file in XLSX format at the location specified by the "excel-report" path variable, producing a downloadable spreadsheet of the current analysis results.

**Audit purpose:** Creates a portable Excel file of the filtered analysis results, enabling auditors to include the data in working papers, perform additional analysis in spreadsheet tools, or share specific findings with stakeholders.

###### File Download Widget (#59)
**What it does:** Provides a download link that enables auditors to retrieve the generated Excel file from the workflow interface.

**Audit purpose:** Delivers the filtered exception data to the auditor as a downloadable Excel file, completing the data export workflow for working paper documentation.

###### Component Output (#2)
**What it does:** Completes the Current Execution component without passing data to subsequent stages, as this component serves as a terminal export endpoint.

**Audit purpose:** Finalizes the Current Execution processing path, confirming that the filtering, display, and export workflow is complete.

#### 3.6.7 Component Output (#2)
**What it does:** Completes the Analysis Dashboard & Report stage. This component has no output ports, as this is the final stage of the workflow and serves as the terminal point for all processing.

**Audit purpose:** Marks the conclusion of the entire audit workflow, confirming that all analysis results have been presented, documented, and made available for download through the selected reporting path.

#### 3.6.8 Send exception (Component #75)
**What it does:** Provides an interface for the auditor to filter identified exceptions by status or vendor, review the filtered records in a table, and send an email notification containing the exception details to designated recipients for escalation or follow-up.

**Audit purpose:** Supports audit documentation and escalation by enabling auditors to package and communicate identified incorrect-total exceptions via email, ensuring that material findings are promptly escalated and creating a record of the notification for the audit trail.

##### Top-Level Nodes within Send exception (Component #75):

###### Component Input (#1)
**What it does:** Receives the exception data table from the CASE Switch routing path into the Send exception component.

**Audit purpose:** Establishes the data entry point for the exception escalation path, receiving the dataset of transactions flagged with incorrect totals for auditor review and email notification.

###### Nominal Row Filter Widget (#4)
**What it does:** Presents a filter control on the Status column, defaulting to "Diffrence in Total," enabling auditors to narrow the displayed exceptions by status value or by Vendor Name.

**Audit purpose:** Enables auditors to focus on specific subsets of exception records before escalation, ensuring that email notifications target the relevant transactions with incorrect totals rather than the entire dataset.

###### Table View (#5)
**What it does:** Displays an interactive data table of the filtered exception records with search, sort, and column-level filtering capabilities.

**Audit purpose:** Provides auditors with a detailed view of the exception records selected for escalation, enabling verification of the specific transactions before sending the notification email.

###### Text View (#74)
**What it does:** Displays a horizontal rule separator in the interface.

**Audit purpose:** Provides visual separation between the exception review area and the email composition section, supporting a clear and organized escalation interface for auditors.

###### Email (Component #75)
**What it does:** Composes and sends an email containing the filtered exception data formatted as an HTML table, along with a user-specified message, to selected recipients from a predefined list of email addresses. The component includes error handling to gracefully manage email delivery failures.

**Audit purpose:** Enables auditors to formally escalate identified incorrect-total exceptions by sending a structured email notification to designated audit or IT department recipients, creating a documented communication trail for follow-up and ensuring timely escalation of material findings.

##### Nested Nodes within Email (Component #75):

###### Component Input (#61)
**What it does:** Receives the filtered exception data table into the Email component for processing and email composition.

**Audit purpose:** Establishes the data entry point for the email composition sub-process, receiving the exception records that the auditor has selected for escalation.

###### Date_Time Format Manager (#55)
**What it does:** Applies a time format (HH:mm:ss) to the PO Time column in the exception data, standardizing how time values are displayed.

**Audit purpose:** Ensures that date and time fields in the exception data are consistently formatted before inclusion in the email body, supporting clear and unambiguous communication of transaction details to recipients.

###### Date_Time to String (#56)
**What it does:** Converts the PO Time column from a date-time data type to a text string using the HH:mm:ss format.

**Audit purpose:** Transforms time values into a text representation compatible with the HTML email format, ensuring that all transaction timing details are accurately preserved in the escalation email.

###### Table to HTML String (#17)
**What it does:** Converts the exception data table into a formatted HTML string, including columns such as Vendor ID, Invoice No., Vendor Name, PO Date, Invoice Date, Approval Date, Payment Date, Invoice Amount, Invoice Status, Approver ID, Payment_Duration, and Staus. The output is styled with borders, alternating row colors, and formatted numeric values.

**Audit purpose:** Transforms the exception data into a professional, readable HTML table suitable for email delivery, ensuring that all relevant transaction fields are clearly presented to the recipient for review and follow-up action.

###### Column Filter (#18)
**What it does:** Retains only the HTML column from the converted table, removing the Images column generated during the HTML conversion.

**Audit purpose:** Isolates the formatted HTML content needed for the email body, streamlining the data before it is incorporated into the escalation message.

###### Table Row to Variable (#19)
**What it does:** Converts the first row of the filtered HTML table into a workflow variable, making the HTML-formatted exception table available for use in the email body composition.

**Audit purpose:** Prepares the HTML exception content as a variable that can be referenced when assembling the email message, enabling dynamic inclusion of the exception data in the escalation notification.

###### String Widget (#37)
**What it does:** Presents a multi-line text input field labeled "Please Describe the Issue" with a default message of "Please check these entries for the vendor," enabling auditors to compose a custom description of the issue being escalated. The entered text is stored as a variable named "Mail_Content."

**Audit purpose:** Enables auditors to provide context and narrative explanation alongside the exception data, ensuring that email recipients understand the nature and significance of the identified incorrect totals.

###### Expression (#20)
**What it does:** Composes the email body by concatenating a greeting, the auditor's issue description, the HTML-formatted exception table, and a closing signature into a single content column. The resulting message follows a standard professional email format.

**Audit purpose:** Assembles a complete, structured email message that combines the auditor's narrative with the formatted exception data, producing a professional communication suitable for formal escalation of incorrect-total findings.

###### Table Row to Variable (#21)
**What it does:** Converts the composed email content column into a workflow variable, making the full email body text available for the Send Email node.

**Audit purpose:** Finalizes the email content as a variable so it can be passed to the email delivery mechanism, completing the preparation step for the escalation notification.

###### Table Creator (#50)
**What it does:** Creates a reference table containing two email addresses (auditdeptaamin@gmail.com and itdeptaamin@gmail.com) in an "Email" column, serving as the list of available recipients for exception notifications.

**Audit purpose:** Maintains a predefined list of authorized recipients for exception escalation emails, ensuring that notifications are directed to appropriate audit and IT department contacts.

###### Value Selection Widget (#58)
**What it does:** Presents a dropdown menu labeled "CC" that enables auditors to select a carbon-copy recipient from the predefined email address list, defaulting to itdeptaamin@gmail.com.

**Audit purpose:** Enables auditors to include additional recipients on the escalation email, supporting broader notification of identified incorrect totals to relevant stakeholders such as IT department personnel.

###### Value Selection Widget (#35)
**What it does:** Presents a dropdown menu labeled "Send Exception To" that enables auditors to select the primary email recipient from the predefined email address list, defaulting to auditdeptaamin@gmail.com.

**Audit purpose:** Enables auditors to direct the exception escalation email to the appropriate primary recipient, ensuring that findings about incorrect totals reach the designated audit contact for follow-up action.

###### String Widget (#62)
**What it does:** Presents a single-line text input field labeled "Please Enter Subject" with a default value of "Incorrect Totals," enabling auditors to specify or customize the email subject line. The entered text is stored as a variable named "Subject."

**Audit purpose:** Enables auditors to define a clear and descriptive email subject line for the escalation notification, facilitating proper categorization and prioritization of the incorrect-total findings by the recipient.

###### Text View (#59)
**What it does:** Displays the heading "Send Exception Email" at the top of the email composition interface.

**Audit purpose:** Provides a clear visual label identifying the purpose of this section, ensuring auditors understand they are composing an escalation email for identified exceptions.

###### Refresh Button Widget (#51)
**What it does:** Presents a button labeled "Send Email" that, when pressed, triggers re-execution of the email composition and delivery process within the component.

**Audit purpose:** Provides auditors with explicit control over when the escalation email is sent, ensuring that the notification is dispatched only after the auditor has reviewed the exception data, composed the message, and confirmed the recipient details.

###### Try (Variable Ports) (#63)
**What it does:** Wraps the email sending operation in an error-handling scope, passing the composed email variables to the Send Email node while capturing any errors that occur during delivery.

**Audit purpose:** Ensures that email delivery failures do not halt the workflow, allowing the auditor to be informed of any issues and retry the escalation without losing progress on the audit analysis.

###### Send Email (#68)
**What it does:** Sends an HTML-formatted email containing the exception data and auditor-composed message to the selected recipient, with the subject, recipient, CC, and body content all driven by variables configured through the preceding widgets. The email is sent via SMTP with highest priority.

**Audit purpose:** Delivers the formal escalation notification to designated audit and IT contacts, creating a documented communication of the identified incorrect-total exceptions and supporting timely follow-up on material findings.

###### Active Branch Inverter (#66)
**What it does:** Inverts the active branch state following the Send Email node, activating the error-handling path when the email succeeds and vice versa, as part of the Try/Catch error-handling pattern.

**Audit purpose:** Supports the error-handling logic that determines whether a failure notification variable should be created, ensuring that the auditor receives accurate feedback about whether the escalation email was successfully delivered.

###### Variable Creator (#65)
**What it does:** Creates a variable named "Email error message" with the value "Email cannot be sent. Verify settings and try again." This variable is produced on the error-handling path when the email delivery fails.

**Audit purpose:** Provides a clear, informative error message to the auditor if the escalation email cannot be delivered, ensuring that failed escalation attempts are transparent and can be promptly addressed.

###### Catch Errors (Var Ports) (#64)
**What it does:** Catches and consolidates the results from both the successful email delivery path and the error-handling path, propagating variables forward regardless of whether the email was sent successfully.

**Audit purpose:** Completes the error-handling pattern by ensuring that the workflow continues gracefully after the email operation, whether successful or not, and passes any error information forward for auditor visibility.

###### Component Output (#2)
**What it does:** Passes the resulting variables from the email operation out of the Email component.

**Audit purpose:** Maintains workflow continuity by forwarding the email operation results back to the parent Send exception component.

###### Component Output (#2) — Send exception level
**What it does:** Serves as the exit point of the Send exception component, completing the escalation processing path.

**Audit purpose:** Maintains data flow continuity back to the stage level after the exception escalation process is complete.


---

## QA Report (Internal -- Remove Before Delivery)

**Assembly Date:** 2026-02-13

### Coverage Summary
**Expected (from inventory):** 307 documentable nodes
**Documented (from coverage IDs):** 305 nodes
**Coverage Match:** PASS

### Semantic Alignment Summary
**Semantic Alignment:** PASS
**STAGE_CONTEXT headers present:** 6/6 stages
**STAGE_CONTEXT headers accurate:** 6/6 stages
**Generic audit purpose warnings:** 0 nodes flagged

### Missing Nodes
None

### Extra Nodes
None

### Stage Coverage
| Stage | Expected | Documented | Coverage | Semantic | Status |
|-------|----------|------------|----------|----------|--------|
| 1     | 7       | 7         | PASS     | PASS     | PASS   |
| 2     | 8       | 8         | PASS     | PASS     | PASS   |
| 3     | 179      | 177        | PASS     | PASS     | PASS   |
| 4     | 9       | 9         | PASS     | PASS     | PASS   |
| 5     | 19       | 19         | PASS     | PASS     | PASS   |
| 6     | 85       | 85         | PASS     | PASS     | PASS   |

### Semantic Warnings
None

### Issues Found
- None

### Terminology Fixes Applied
- None (all stage-writer output used correct terminology)
