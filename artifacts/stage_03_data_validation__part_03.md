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

<!-- COVERAGE_IDS: #216,#1,#196,#195,#181,#186,#180,#175,#176,#177,#184,#195,#183,#183,#186,#232,#204,#230,#208,#198,#231,#220,#233,#219,#221,#183,#2,#2,#217,#1,#212,#211,#181,#219,#218,#180,#184,#185,#177,#186,#183,#210,#186,#232,#204,#230,#208,#198,#231,#220,#219,#221,#183,#2,#2 -->
