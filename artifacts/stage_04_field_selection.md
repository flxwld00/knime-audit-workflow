<!-- STAGE_CONTEXT:
stage_number: 4
stage_objective: "Allow the auditor to map the correct columns (quantity, unit price, total amount, invoice date, etc.) and store these choices as flow variables for downstream calculations."
workflow_objective: "Identify transactions where the recorded document total (e.g., invoice total, PO line total) does not match the amount that should result from the underlying calculation (quantity × unit price)."
risk_addressed: "Incorrect or manipulated totals can lead to overpayments/underpayments, misstated expenses/revenue, and potential fraud (e.g., changing the invoice total while leaving quantity and price unchanged). Data-quality issues (missing values, wrong formats, invalid dates) can also hide or distort exceptions."
risk_focus: "Wrong column mapping (e.g., selecting the wrong total field) leading to incorrect calculations and unreliable audit conclusions."
-->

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

<!-- COVERAGE_IDS: #1,#102,#23,#20,#21,#24,#22,#2,#75 -->
