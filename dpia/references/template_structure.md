# DPIA template structure and JSON schema

The generator script (`scripts/generate_dpia.js`) takes a JSON file with the structure below and produces a .docx matching a standard ICO aligned DPIA template.

## Template layout

The document follows this exact order:

1. **Title block**: an optional organisation name on its own line (bold, centred, upper case) if `controller.orgName` is supplied, then "DATA PROTECTION IMPACT ASSESSMENT" bold, centred. Do not change this header based on the project subject. The subject goes inside the controller table.
2. **Heading: Controller details**, followed by a three row table:
   - Row 1: "Name of controller" with "[Name of controller]" as a placeholder value (or a user supplied override)
   - Row 2: "Subject/title of DPIA" with the user supplied subject
   - Row 3: "Name of DPO" with an empty cell by default. The user can fill this in by hand after the draft is generated, or supply a specific name during the interview.
3. **Heading: Step 1: Identify the need for a DPIA**, followed by a single cell table whose header row contains the grey shaded prompt text from the template, and a second row containing the user's prose answer.
4. **Heading: Step 2: Describe the processing**, followed by four single cell tables, one per sub section (nature, scope, context, purposes). Each has a prompt header row and a content row.
5. **Heading: Step 3: Consultation process**: single cell two row table.
6. **Heading: Step 4: Assess necessity and proportionality**: single cell two row table.
7. **Heading: Step 5: Identify and assess risks**: four column table. Header row with column titles, then one row per risk (nine standard risks plus any additional ones).
8. **Heading: Step 6: Identify measures to reduce risk**: first a one cell prompt row, then a five column header row, then one row per medium or high risk.
9. **Heading: Step 7: Sign off and record outcomes**: three column table with fixed rows for each sign off item.

All tables use light grey shading (`D9D9D9`) for prompt and header rows, and white for content rows. Tables span the full content width (9360 DXA on US Letter with 1 inch margins).

## Exact prompt text (template verbatim)

These strings must appear verbatim in the generated document. Do not reword them. They use en dashes (–), which are part of the original template and should be preserved.

### Step 1 prompt

> Explain broadly what project aims to achieve and what type of processing it involves. You may find it helpful to refer or link to other documents, such as a project proposal. Summarise why you identified the need for a DPIA.  Describe the boundary lines of the DPIA and what is covered by the DPIA – some elements may be covered by a separate DPIA.

### Step 2a (nature) prompt

> **Describe the nature of the processing:** how will you collect, use, store and delete data? What is the source of the data? Will you be sharing data with anyone? You might find it useful to refer to a flow diagram or other way of describing data flows including data entry and exit points and location. Are any types of processing identified as likely high risk?

### Step 2b (scope) prompt

> **Describe the scope of the processing:** what is the nature of the data, and does it include special category or criminal offence data? How much data will you be collecting and using? How often? How long will you keep it? How many individuals are affected? What geographical area does it cover?

### Step 2c (context) prompt

> **Describe the context of the processing:** what is the nature of your relationship with the individuals? How much control will they have? Would they expect you to use their data in this way? Do they include children or other vulnerable groups? Are there prior concerns over this type of processing or security flaws? Is it novel in any way? What is the current state of technology in this area? Are there any current issues of public concern that you should factor in? Are there any approved codes of conduct or certification scheme that apply?

### Step 2d (purposes) prompt

> **Describe the purposes of the processing:** what do you want to achieve? What is the intended effect on individuals? What are the benefits of the processing – for your organisation and more broadly (e.g. for society)?

### Step 3 prompt

> **Consider how to consult with relevant stakeholders:** describe when and how you will seek individuals' views – or justify why it's not appropriate to do so.  Who else do you need to involve within your organisation? Do you need to ask your processors to assist? Do you plan to consult information security experts, or any other experts?

### Step 4 prompt

> **Describe compliance and proportionality measures, in particular:** what is your lawful basis for processing? Does the processing actually achieve your purpose? Is there another way to achieve the same outcome? How will you prevent function creep? How will you ensure data quality and data minimisation? What information will you give individuals? How will you help to support their rights? What measures do you take to ensure processors comply? How do you safeguard any international transfers?

### Step 6 prompt

> **Identify additional measures you could take to reduce or eliminate risks identified as medium or high risk in step 5**

## Nine standard risks (Step 5, pre populated)

Each of these appears as a row in the Step 5 table with the exact description below (en dashes preserved):

1. Fairness – the processing of the individuals data is not within their reasonable expectations or potentially unexpected
2. Data Quality – personal information is not kept accurate, relevant or up-to date
3. Data Minimisation – risk that data collected in order to [INSERT PURPOSE] uses a disproportionate amount of data
4. Security - risk that data is not protected in transfer to or from the controller and the proposed supplier
5. Security – risk that access at the supplier is not properly controlled or authorized
6. Security – risk of misuse of personal data by the appointed processor, their staff, or sub processors
7. Security – risk that personal data breaches will not be identified and managed in accordance with the applicable laws and in a timely manner
8. Data Exports – personal data may be sent outside the UK to non-UK processors who do not comply with UK GDPR data export requirements
9. Data retention – data is processed for longer than necessary

For row 3 (Data Minimisation), replace `[INSERT PURPOSE]` with the purpose phrase from the user's Step 2d answer.

## JSON schema

The generator expects a JSON file shaped like this:

```json
{
  "controller": {
    "orgName": "",
    "name": "[Name of controller]",
    "subject": "Supplier onboarding DPIA",
    "dpo": ""
  },
  "step1": "Prose paragraph describing the project, processing, triggers for the DPIA, and boundaries.",
  "step2": {
    "nature": "Prose describing collection, use, storage, deletion, source, sharing, high risk activities.",
    "natureTable": [
      {
        "step": "Collection",
        "data": "Pseudonymised records",
        "stored": "Yes, encrypted at rest",
        "access": "Processor pipeline service account",
        "retention": "10 years"
      }
    ],
    "scope": "Prose describing data types, volume, frequency, retention, individuals affected, geography.",
    "context": "Prose describing relationship, control, expectations, vulnerability, novelty, public concern.",
    "purposes": "Prose describing aims, effects, and benefits."
  },
  "step3": "Prose describing consultation with stakeholders and experts.",
  "step4": "Prose describing lawful basis, proportionality, function creep, data quality, rights, processor compliance, and international transfers.",
  "step5": {
    "purposePhrase": "carry out the project's analysis",
    "risks": [
      {
        "description": "Fairness – the processing of the individuals data is not within their reasonable expectations or potentially unexpected",
        "likelihood": "Remote",
        "severity": "Minimal",
        "overall": "Low"
      }
    ]
  },
  "step6": [
    {
      "risk": "Data Exports",
      "options": "Standard Contractual Clauses plus Transfer Impact Assessment; restrict sub processor list.",
      "effect": "Reduced",
      "residual": "Low",
      "approved": "Yes"
    }
  ],
  "step7": {
    "measuresApprovedBy": "",
    "residualRisksApprovedBy": "",
    "dpoAdviceProvided": "",
    "dpoAdviceSummary": "",
    "dpoAdviceAcceptedBy": "",
    "dpoAdviceComments": "",
    "consultationReviewedBy": "",
    "consultationComments": "",
    "reviewedBy": ""
  }
}
```

### Field notes

- **`controller.dpo`**: Empty by default. The generator leaves the DPO cell blank so the user can fill in a name by hand. If the user supplies a specific name during the interview, it goes here.
- **`step1`, `step2.*` (except `natureTable`), `step3`, `step4`**: Multi paragraph prose. Use `\n\n` between paragraphs; the generator splits on blank lines to create separate paragraphs.
- **`step2.natureTable`**: Optional. If present and non empty, the generator adds a small five column table inside the Step 2a cell, after the prose. If omitted, only the prose appears.
- **`step5.purposePhrase`**: Plain text, inserted in place of `[INSERT PURPOSE]` in risk row 3. If empty, the placeholder remains as is.
- **`step5.risks`**: Array. The first nine entries are the standard risks from the template, with user supplied ratings. Additional entries are project specific risks.
- **`step6`**: Array of mitigation rows. If empty, the generator writes a single content row saying "No risks rated medium or high in Step 5, so no mitigation entries are required."
- **`step7.*`**: Empty strings are acceptable. The generator writes `[To be completed]` in place of empty strings in name and approval fields, and leaves Summary and Comments cells visually empty.

## Page and style settings

- Page size: US Letter (12240 × 15840 DXA)
- Margins: 1 inch all round (1440 DXA)
- Default font: Arial 11pt (22 half points)
- Headings: Arial bold, H1 16pt (32 half points)
- Tables: full width 9360 DXA, single borders, light grey shading `D9D9D9` for prompt and header rows
- Cell margins: 80 top and bottom, 120 left and right (DXA)
