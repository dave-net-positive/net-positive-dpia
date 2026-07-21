# DPIA skill (UK GDPR, ICO format)

An [Agent Skill](https://www.anthropic.com/news/skills) that guides a user through creating a **Data Protection Impact Assessment** for UK GDPR, and outputs a completed document in the ICO's DPIA format as a Word file.

The aim is not to write the DPIA for you. It is to help you produce a good one efficiently. To a non specialist, the ICO's free text template is time consuming and hard to interpret, so this skill walks you through it section by section, explains what each question is really asking in plain English, and turns your answers into properly worded prose in the right structure.

## What it does

- Runs a structured, seven step interview that mirrors the ICO DPIA template (need for a DPIA, the processing, consultation, necessity and proportionality, risk assessment, mitigation, sign off).
- Uses **interactive inline forms** where the environment supports them, with a plain English explanation under every question.
- Offers a **Use example** button on many questions: one click drops a worked example into the answer box so you can edit it rather than start from a blank page.
- Falls back to a **conversational interview** in chat where forms are not available.
- Converts answers into formal, third person, British English prose, and generates a Word document that matches a standard ICO aligned DPIA template (controller table, the seven steps, the nine standard risks, the mitigation and sign off tables).
- Keeps you honest on data protection: it refuses to embed real personal data in the document and prompts for placeholders instead.

## Where it works

The skill works best in Claude, where the interactive forms render natively. It also runs in other harnesses that accept the Skill format, though some features, such as the interactive forms, may be unavailable; in that case it uses the conversational interview and the examples show as guidance text.

## Install

Download **`dpia.skill`** from this repository and add it as a skill in a compatible client, or unzip it and point your agent at the `dpia/` folder.

The document generator needs Node.js with the `docx` package:

```bash
npm install -g docx
```

## Layout

```
dpia/
  SKILL.md                     the skill definition and workflow
  assets/form_1..7_*.html      one interactive form per DPIA step
  references/                  interview script, template structure, plain English glossary
  scripts/generate_dpia.js     builds the .docx from a JSON payload
```

## Notes

This is a generic tool. It ships with no organisation baked in: the controller name defaults to a placeholder and an optional organisation name can be supplied per document. Health and research examples appear only as illustrations, since that is the most common high risk context in ICO guidance.

It is a drafting aid, not legal advice. Your Data Protection Officer must review any DPIA before it is finalised, and if a residual risk stays high, Article 36 requires consultation with the ICO before processing begins.

---

Built by [Net Positive](https://net-positive.uk) by orchestrating AI (primarily Claude) against a tight specification, with critical review.
