<!-- STAGE_CONTEXT:
stage_number: 6
stage_objective: "Present the results in a dashboard and support audit documentation by generating a report and/or an exception package for follow-up."
workflow_objective: "Identify transactions where the recorded document total (e.g., invoice total, PO line total) does not match the amount that should result from the underlying calculation (quantity × unit price)."
risk_addressed: "Incorrect or manipulated totals can lead to overpayments/underpayments, misstated expenses/revenue, and potential fraud (e.g., changing the invoice total while leaving quantity and price unchanged). Data-quality issues (missing values, wrong formats, invalid dates) can also hide or distort exceptions."
risk_focus: "Lack of audit trail or incomplete documentation of identified exceptions; failure to escalate material issues in time."
-->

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

<!-- COVERAGE_IDS: #61,#2,#227,#55,#56,#49,#1,#2,#47,#49,#50,#51,#52,#53,#70,#72,#73,#74,#43,#77,#1,#2,#35,#39,#40,#58,#59,#60,#61,#62,#67,#74,#75,#76,#77,#66,#66,#2,#56,#57,#58,#59,#60,#61,#62,#63,#64,#65,#60,#61,#2,#58,#59,#60,#63,#65,#72 -->
