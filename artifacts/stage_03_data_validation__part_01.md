<!-- STAGE_CONTEXT:
stage_number: 3
stage_objective: "Run optional data-quality checks (numeric validity, string checks, date checks, missing values, and range/threshold checks) to assess readiness for the incorrect-totals test."
workflow_objective: "Identify transactions where the recorded document total (e.g., invoice total, PO line total) does not match the amount that should result from the underlying calculation (quantity × unit price)."
risk_addressed: "Incorrect or manipulated totals can lead to overpayments/underpayments, misstated expenses/revenue, and potential fraud (e.g., changing the invoice total while leaving quantity and price unchanged). Data-quality issues (missing values, wrong formats, invalid dates) can also hide or distort exceptions."
risk_focus: "Bad formats (e.g., numbers stored as text), invalid dates, or missing values that could hide exceptions or create misleading differences."
-->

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

<!-- COVERAGE_IDS: #1,#75,#219,#218,#220,#212,#199,#197,#201,#200,#164,#186,#216,#172,#174,#176,#188,#231,#219,#154,#158,#233,#204,#207,#192,#194,#208,#164,#198,#235,#217,#232,#213,#202,#203,#204,#201,#1,#2,#199,#200,#201,#165,#182,#2,#202,#204,#205,#208,#231,#196,#198,#214,#212,#213,#209,#210,#216,#201,#232,#236,#233 -->
