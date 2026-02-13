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

<!-- COVERAGE_IDS: #75,#1,#2,#4,#5,#74,#75,#61,#2,#17,#18,#19,#20,#21,#35,#37,#50,#51,#55,#56,#58,#59,#62,#63,#64,#65,#66,#68 -->
