<!-- STAGE_CONTEXT:
stage_number: 1
stage_objective: "Let the user provide the transaction dataset (Excel) and convert it into a KNIME table for the rest of the workflow."
workflow_objective: "Identify transactions where the recorded document total (e.g., invoice total, PO line total) does not match the amount that should result from the underlying calculation (quantity × unit price)."
risk_addressed: "Incorrect or manipulated totals can lead to overpayments/underpayments, misstated expenses/revenue, and potential fraud (e.g., changing the invoice total while leaving quantity and price unchanged). Data-quality issues (missing values, wrong formats, invalid dates) can also hide or distort exceptions."
risk_focus: "Using the wrong file/version, missing required sheets/columns, or inconsistent file structure that could invalidate the audit test."
-->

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

<!-- COVERAGE_IDS: #1,#75,#222,#221,#3,#223,#2 -->
