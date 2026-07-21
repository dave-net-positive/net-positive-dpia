# DPIA interview questions (conversational fallback)

Use this script when the interactive form path is unavailable, or when the user asks to do the interview in chat rather than via forms. Walk through it section by section. Each section heading corresponds to a section in the DPIA template. Group the bullet points under each heading into a single conversational message so the user can answer them together. Then wait for their response before moving on.

Remember:

- British English throughout: authorise, minimise, organisation, behaviour, recognise.
- No em dashes in your writing. Use commas, colons, or restart the sentence.
- Use role names, not personal names.
- Draw on `references/plain_english_glossary.md` when the user asks what a term means.

Before starting, confirm the basics:

- "What's the subject or title of this DPIA? For example, 'Genomics Pipeline with Acme BioTech' or 'Participant Portal Redesign'."
- "Who is the data controller for this project?"

Then proceed through the seven steps.

---

## Step 1: Identify the need for a DPIA

Open with: "Let's start with the basics of the project and why this DPIA is needed."

Ask together:

- What is this project about, in one or two sentences? What is it trying to achieve?
- What processing of personal data does it involve? For example, collection, analysis, sharing, or storage.
- Why have you identified that a DPIA is needed? Common triggers include large scale processing of health or genomic data, automated decision making, systematic monitoring, innovative technology, vulnerable data subjects, or matching of datasets. Plain English: a DPIA is required when the processing is likely to pose a high risk to people's rights and freedoms.
- What are the boundaries of this DPIA? What is in scope, and is there anything related that sits in a separate DPIA?

A good answer covers the project purpose, the types of processing, at least one trigger criterion, and a clear in scope and out of scope boundary.

---

## Step 2: Describe the processing

This is the biggest step. It has four sub sections. Ask them one at a time so the user does not get overwhelmed.

### Step 2a: Nature of the processing

"Now I need to understand how the data flows through the project."

Ask together:

- How will personal data be collected, and from what source?
- How will it be used (what operations, pipelines, or analyses)?
- Where and how will it be stored?
- How and when will it be deleted?
- Will data be shared with anyone, for example internal teams, processors, or third parties?
- Are any of these activities ones you would consider high risk in themselves?

If the user has a data flow diagram, invite them to describe it or reference it. If deletion or retention is not mentioned, ask a follow up, that is a frequent gap.

Optionally ask: "For each main step in the data flow, can you give me a quick summary row? Step name, data collected, whether it is stored, who has access, and retention period."

### Step 2b: Scope of the processing

Ask together:

- What is the nature of the data? Does it include special category data (health, genetic, biometric, racial or ethnic origin, political opinions, religion, trade union membership, sex life or sexual orientation), or criminal offence data?
- Roughly how much data will be collected or processed? Number of records, volume, range of fields.
- How often will processing occur? One off, continuous, or periodic?
- How long will the data be kept?
- How many individuals are affected?
- What geographical area does the processing cover? UK only, EEA, or international?

Research and health processing often involves special category data at scale. If the user downplays the scope, gently probe.

### Step 2c: Context of the processing

Ask together:

- What is the relationship between the controller and the data subjects? For example, participants who consented, employees, or third parties.
- How much control do they have over the processing?
- Would they reasonably expect their data to be used in this way, given what they were told at enrolment or consent?
- Does the processing involve children or other vulnerable groups?
- Are there any prior concerns, security issues, or complaints relating to this type of processing?
- Is anything novel, such as new technology, a new partner, or a new type of analysis?
- What is the current state of technology in this area, and are there codes of conduct or certifications that apply?
- Are there any public concern or trust issues to factor in?

This section often reveals whether participant consent covers the proposed use. If there is any doubt, flag it.

### Step 2d: Purposes of the processing

Ask together:

- What are you trying to achieve with this processing?
- What is the intended effect on the individuals whose data is processed?
- What are the benefits to your organisation?
- What are the broader benefits to science, public health, or society?

---

## Step 3: Consultation process

Open with: "Let's cover who has been or will be consulted about this processing."

Ask together:

- Will you seek the views of data subjects (participants) about this processing? How and when? If not, why not?
- Who else inside your organisation, or at partner or collaborating institutions, needs to be involved?
- Will any processors assist with this DPIA or provide input on security or operational details?
- Will you consult information security experts, ethicists, legal advisers, or other specialists?

Article 35(9) requires data controllers to seek data subjects' views "where appropriate". If the user says they will not consult participants, make sure they have a documented justification.

---

## Step 4: Assess necessity and proportionality

Open with: "Now for the necessity and proportionality assessment. This is where the compliance detail lives."

Ask together:

- What is your lawful basis under UK GDPR for this processing (Article 6)? And if special category data is involved, what is your Article 9 condition?
- Does the processing actually achieve the stated purpose, or is there another way to achieve the same outcome with less data?
- How will you prevent function creep, meaning data being used for purposes beyond what is described here?
- How will you ensure data quality (accurate and up to date) and data minimisation (only what is necessary)?
- What will you tell the data subjects about this processing, and how?
- How will you support their rights (access, rectification, erasure, objection, portability, restriction)?
- If processors are involved, what measures ensure they comply with UK GDPR?
- Are there any international transfers? If so, what safeguards apply (adequacy decision, standard contractual clauses, binding corporate rules, transfer impact assessment)?

This is the longest section and often the weakest in first drafts. Push for specifics. "We comply with GDPR" is not an acceptable answer; ask what specifically is done.

---

## Step 5: Identify and assess risks

Open with: "Now we'll go through the risks. The template has nine standard risks pre populated. For each one, tell me how likely and how severe it is for your project, plus the overall rating. Then we will capture any extra risks specific to your project."

The nine standard risks are:

1. **Fairness**: processing outside data subjects' reasonable expectations
2. **Data quality**: personal information not accurate, relevant, or up to date
3. **Data minimisation**: disproportionate amount of data collected for the stated purpose
4. **Security (transfer)**: data not protected in transfer to or from the controller and the supplier
5. **Security (access)**: access at the supplier not properly controlled or authorised
6. **Security (misuse)**: misuse of participant data by the processor, their staff, or sub processors
7. **Security (breach management)**: breaches not identified and managed in time or in line with law
8. **Data exports**: personal data sent outside the UK to processors not compliant with UK GDPR transfer rules
9. **Data retention**: data processed for longer than necessary

For each of these nine risks, use `ask_user_input_v0` to collect three ratings:

- Likelihood of harm: Remote / Possible / Probable
- Severity of harm: Minimal / Significant / Severe
- Overall risk: Low / Medium / High

Batch the three ratings for one risk in a single `ask_user_input_v0` call. Present the risk description first in a short chat message, then the rating buttons.

After the nine standard risks, ask: "Are there any additional project specific risks I should capture? If so, describe each one and give me the same three ratings."

Keep track of which risks are rated medium or high. Those need mitigation in Step 6.

---

## Step 6: Identify measures to reduce risk

Open with: "For each risk you rated medium or high, we need to record mitigation measures."

For each medium or high risk, ask together:

- What options can reduce or eliminate this risk? Be specific. Technical controls, contractual clauses, or process changes.
- What effect do those options have? Is the risk eliminated, reduced, or accepted?
- What is the residual risk after those measures are in place? Low, medium, or high?
- Has the measure been approved? Yes or no.

If the user leaves residual risk as "high", flag that Article 36 requires consultation with the ICO before processing can proceed.

If no risks were rated medium or high in Step 5, tell the user: "No risks were rated medium or high, so Step 6 has no entries. I'll note that in the document."

---

## Step 7: Sign off and record outcomes

Open with: "The sign off section is usually left blank for approvers to complete after reviewing the draft. The default here is to leave it empty and let approvers fill it in by hand. Is that fine, or do you want to pre fill any role based fields?"

If the user wants to pre fill, keep to role labels rather than personal names. Names can be added later. Ask about each item:

- Measures approved by (role and date)
- Residual risks approved by (role and date)
- DPO advice provided (date) and a short summary of the advice
- DPO advice accepted or overruled by (role, and if overruled, the reason)
- Consultation responses reviewed by (role)
- Who will keep the DPIA under review (role)

The default for this skill is **leave blank** and show `[To be completed]` placeholders.

---

## Wrapping up the interview

Before generating the document, summarise back to the user in one short sentence per step. Do not show the full prose. Example:

> "Here's what I've got:
>
> Step 1: New genomics pipeline, triggered by large scale genetic data processing.
>
> Step 2: Pseudonymised genetic sequences from 200,000 participants, held 10 years, analysed on a UK hosted platform.
>
> Step 3: Consultation with the Ethics Advisory Committee and the processor's security team; no direct participant consultation because it falls within existing consent.
>
> Step 4: Article 6(1)(e) public task and Article 9(2)(j) research; data minimisation via selective variant extraction.
>
> Step 5: 2 risks rated medium (data exports, security access), 7 rated low.
>
> Step 6: Mitigations include standard contractual clauses for exports and multi factor authentication for supplier access, both reducing to low residual.
>
> Step 7: Left blank for sign off.
>
> Shall I generate the document, or is there anything to adjust?"

Only proceed to generation once the user confirms.
