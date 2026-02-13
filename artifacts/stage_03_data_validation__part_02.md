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

<!-- COVERAGE_IDS: #214,#203,#204,#205,#202,#1,#2,#200,#217,#218,#219,#166,#181,#226,#204,#208,#210,#227,#196,#198,#216,#212,#213,#209,#230,#217,#201,#231,#233,#232,#215,#197,#198,#199,#196,#1,#2,#194,#195,#169,#166,#232,#204,#222,#208,#231,#154,#158,#155,#217,#218,#219,#230,#223,#221,#198,#234,#233,#227,#235 -->
