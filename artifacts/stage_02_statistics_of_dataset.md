<!-- STAGE_CONTEXT:
stage_number: 2
stage_objective: "Provide a quick profile of the dataset (size, basic numeric summaries, and missing values) while passing the data forward unchanged."
workflow_objective: "Identify transactions where the recorded document total (e.g., invoice total, PO line total) does not match the amount that should result from the underlying calculation (quantity \u00d7 unit price)."
risk_addressed: "Incorrect or manipulated totals can lead to overpayments/underpayments, misstated expenses/revenue, and potential fraud (e.g., changing the invoice total while leaving quantity and price unchanged). Data-quality issues (missing values, wrong formats, invalid dates) can also hide or distort exceptions."
risk_focus: "Incomplete populations, missing key fields, or extreme/outlier values that may indicate data extraction issues or increase false positives/negatives."
-->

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

<!-- COVERAGE_IDS: #159,#218,#150,#75,#219,#155,#154,#164 -->
