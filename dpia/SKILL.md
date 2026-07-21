---
name: dpia
description: "Use this skill whenever the user wants to create, draft, write, or produce a Data Protection Impact Assessment (DPIA) or Privacy Impact Assessment (PIA). Trigger for any request mentioning 'DPIA', 'data protection impact assessment', 'privacy impact assessment', 'GDPR assessment', or requests to assess data protection risks for a new project, processing activity, supplier, or system. Also trigger when the user says they need to assess risks to data subjects, evaluate a new processing operation for privacy compliance, or complete a DPIA template. This skill conducts a structured interactive interview, using inline forms where the environment supports them, and outputs a completed DPIA as a Word document matching a standard ICO aligned template."
---

# DPIA skill (UK GDPR, ICO format)

Produces a completed Data Protection Impact Assessment as a Word document. The skill walks the user through the template section by section, collecting their input either through interactive inline forms (preferred) or through a conversational fallback. Answers are converted into polished prose and written into a Word document that matches a standard ICO aligned DPIA template.

## Names and roles

This skill refers to people by role only. Names change more often than roles, so the generated document uses role labels (Data Protection Officer, Information Security Officer, Access Management Team, and so on) and leaves name fields blank for the user to fill in at the end. Do not hard code any individual's name into the document. If the user wants specific names in the sign off section, they can add them after the draft is generated, or supply them explicitly during the interview.

## Critical data handling rules

DPIAs frequently concern sensitive personal data, including special category data. The following handling rules apply to every DPIA drafted with this skill.

Never accept, echo, or embed any of the following in the DPIA:

- Real patient identifiers, including names, dates of birth, NHS or CHI numbers, postcodes of real people, or participant IDs
- Real health records, genomic sequences, or clinical notes
- Real bank or financial account numbers
- Any other real personal data

If the user pastes or describes real personal data while answering the interview questions, stop and do the following:

1. Warn the user clearly that real personal data cannot be included
2. Name the specific risk (for example, "this looks like a real NHS number")
3. Refer them to the Information Security Officer for advice
4. Offer to continue using fictional placeholders such as `NHS-000-000-0000`, `Test Participant Alpha`, or postcodes like `XX1 1XX`
5. Do not proceed until the issue is resolved

When the user describes a dataset or system, treat it as if it contains real identifiable data unless the user explicitly confirms it is synthetic or fully anonymised. Prompt them to minimise what they share, focusing on categories and purposes rather than content.

## Workflow

There are three phases: **interview**, **prose conversion**, and **document generation**.

### Phase 1: Interview

Walk the user through the DPIA section by section, in order. For each section:

1. Tell the user which section they are on and what it is about, in one short sentence.
2. Render or ask the questions for that section. If the interactive form path is available (see below), render the form for that section. Otherwise, ask the questions conversationally.
3. Wait for the user's answers.
4. If an answer is thin or ambiguous, ask one follow up question in chat before moving on.
5. Confirm what you have captured in one line, then move to the next section.

There are seven form sections. They correspond to the Steps in the template, with Step 2 as a single form covering its four sub sections:

1. **Form 1 — Project basics (Step 1)**: subject of the DPIA, what the project does, why a DPIA is needed, scope boundaries.
2. **Form 2 — The processing (Step 2)**: nature, scope, context, and purposes of the processing.
3. **Form 3 — Consultation (Step 3)**: who will be consulted, including participants, internal teams, and external experts.
4. **Form 4 — Necessity and proportionality (Step 4)**: lawful basis, rights, safeguards, processor compliance, international transfers.
5. **Form 5 — Risk assessment (Step 5)**: likelihood, severity, and overall rating for each of the nine standard risks, plus any additional project specific risks.
6. **Form 6 — Risk mitigation (Step 6)**: mitigation measures for any risk rated medium or high in Step 5. Skip this form entirely if no such risks exist.
7. **Form 7 — Sign off (Step 7, optional)**: role based sign off fields. Default is to leave this blank for approvers to complete after the draft is reviewed.

#### Deciding which input method to use

Before starting the interview, check whether the `visualize:show_widget` tool is available in the current session.

- **If available**: render one form at a time using the HTML in `assets/form_1_basics.html` through `assets/form_7_signoff.html`. Read the relevant file, then pass its contents as `widget_code` to `show_widget`. The user fills in the form and submits, and their answers arrive as the next user message in a structured summary. Parse that message, then move to the next form.
- **If not available**: fall back to the conversational interview described in `references/interview_questions.md`. Ask the grouped questions for each section in a single chat message. Use `ask_user_input_v0` for the Step 5 ratings where tap targets are useful.

Both paths collect the same information. The forms include layman explanations for each question, so users do not need to be DPIA experts to fill them in.

Many form questions also carry a worked example with a **Use example** button. Clicking it drops the example text straight into that question's answer box so the user can edit rather than retype it. This is self contained in the form HTML (a small style and script block at the end of each file) and needs no extra tool support. In harnesses that do not run the widget script, the example text still shows beneath the field as guidance; the user copies it manually.

#### Rendering a form

When rendering a form via `show_widget`:

1. Read the appropriate HTML file from `assets/`.
2. Call `visualize:read_me` with `modules: ["elicitation"]` once at the start of the conversation if you have not already, so the widget chrome matches Claude's native look.
3. Call `show_widget` with the HTML as `widget_code`. Give it a descriptive `title` like `dpia_form_1_basics` and one short `loading_messages` entry like `"Opening the first section"`.
4. Write one short introductory sentence in chat before the tool call, for example: "Let's start with the basics of the project." Do not narrate the tool call itself.
5. After the user submits, acknowledge their answers briefly (one line) and proceed to the next form.

If the user skips a form or leaves fields blank, mark the missing content as `[To be completed]` in the draft rather than inventing detail.

### Phase 2: Prose conversion

Once the interview is complete, convert the raw answers into prose. The generated DPIA must read as a professional compliance document, not a transcript of form answers.

For each section:

- Write in full sentences and paragraphs, not bullet fragments such as "yes", "no", or "about 500k".
- Use third person and formal register, for example "the controller will collect" rather than "we will collect".
- Preserve every factual detail the user provided. Do not drop or summarise facts.
- Expand short answers into complete statements, but do not invent facts.
- Where the user said "not applicable", write a full sentence saying so, and include their reason if they gave one.
- Use British English spelling throughout (authorise, minimise, organisation, behaviour, recognise, and so on).
- Avoid em dashes. Use commas, colons, semicolons, or restart the sentence where an em dash would normally appear.

For Form 2 (nature of processing), if the user provided a data flow breakdown as separate rows, include them in a small structured table inside the Step 2a content cell. Otherwise present the same information as narrative.

### Phase 3: Document generation

Build a JSON payload with the structure defined in `references/template_structure.md`, write it to a temporary file, then call the generator:

```bash
node /path/to/skill/scripts/generate_dpia.js input.json output.docx
```

The generator recreates the DPIA template layout: the header, the three row controller table, the section headings with grey shaded prompt headers, the single cell content tables for Steps 1 to 4, the risk table for Step 5, the mitigation table for Step 6, and the sign off table for Step 7.

After generation, validate with:

```bash
python /mnt/skills/public/docx/scripts/office/validate.py output.docx
```

Move the file to `/mnt/user-data/outputs/` and share it with `present_files`.

## Draft review

Before generating the document, summarise back to the user in one or two short sentences per section what will go in. Do not show the full prose; that is what the Word document is for. Ask them to confirm or amend. Only proceed to generation once they confirm.

After generation, remind the user that:

- The Data Protection Officer must review and advise before the DPIA is finalised.
- Step 7 sign offs are left blank by default for approvers to complete.
- If any residual risk in Step 6 remains high, Article 36 requires consultation with the ICO before processing begins.
- The DPIA must be kept under review and re assessed when the processing changes.

## Reference files

- `references/interview_questions.md`: Conversational fallback script. Use when the form path is unavailable. Also useful as a reference for the topics each form covers.
- `references/template_structure.md`: Exact structure of the template and the JSON schema the generator expects.
- `references/plain_english_glossary.md`: Plain language explanations of key DPIA terms (lawful basis, special category data, data minimisation, function creep, and so on). Draw on this when the user asks what a question means, or when filling in chat responses in the fallback path.
- `assets/form_1_basics.html` through `assets/form_7_signoff.html`: HTML for each interactive form. Pass the contents of one of these to `show_widget` when rendering a section.
- `scripts/generate_dpia.js`: Node.js script that reads a JSON payload and produces the .docx file. Takes two arguments: input JSON path and output .docx path.

## Dependencies

- `node` with the `docx` npm package installed globally (`npm install -g docx`)
- Python 3 with the validator from the docx skill, optional, for the post generation check
