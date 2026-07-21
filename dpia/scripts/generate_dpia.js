#!/usr/bin/env node
/**
 * generate_dpia.js
 *
 * Reads a DPIA JSON payload and produces a Word document matching the
 * a standard ICO aligned DPIA template.
 *
 * Usage:
 *   node generate_dpia.js <input.json> <output.docx>
 */

const fs = require("fs");
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  ShadingType,
} = require("docx");

// Helpers

const BORDER = { style: BorderStyle.SINGLE, size: 4, color: "999999" };
const BORDERS = { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER };
const PROMPT_FILL = "D9D9D9";
const HEADER_FILL = "BFBFBF";
const CELL_MARGINS = { top: 80, bottom: 80, left: 120, right: 120 };
const CONTENT_WIDTH = 9360;

function parseRuns(text, baseProps = {}) {
  if (text === null || text === undefined) return [new TextRun({ text: "", ...baseProps })];
  const runs = [];
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith("**") && part.endsWith("**")) {
      runs.push(new TextRun({ text: part.slice(2, -2), bold: true, ...baseProps }));
    } else {
      runs.push(new TextRun({ text: part, ...baseProps }));
    }
  }
  return runs.length ? runs : [new TextRun({ text: "", ...baseProps })];
}

function prose(text) {
  const safe = (text === null || text === undefined) ? "" : String(text);
  const blocks = safe.split(/\n{2,}/).map(b => b.trim()).filter(b => b.length > 0);
  if (blocks.length === 0) {
    return [new Paragraph({ children: [new TextRun("")] })];
  }
  return blocks.map(b =>
    new Paragraph({
      children: parseRuns(b),
      spacing: { after: 120 },
    })
  );
}

function sectionHeading(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 180 },
    children: [new TextRun({ text, bold: true, size: 32, font: "Arial" })],
  });
}

function promptCell(text, widthDxa = CONTENT_WIDTH) {
  return new TableCell({
    borders: BORDERS,
    width: { size: widthDxa, type: WidthType.DXA },
    shading: { fill: PROMPT_FILL, type: ShadingType.CLEAR, color: "auto" },
    margins: CELL_MARGINS,
    children: [
      new Paragraph({ children: parseRuns(text) }),
    ],
  });
}

function contentCell(textOrParagraphs, widthDxa = CONTENT_WIDTH) {
  let children;
  if (Array.isArray(textOrParagraphs)) {
    children = textOrParagraphs;
  } else {
    children = prose(textOrParagraphs);
  }
  return new TableCell({
    borders: BORDERS,
    width: { size: widthDxa, type: WidthType.DXA },
    margins: CELL_MARGINS,
    children,
  });
}

function headerCell(text, widthDxa) {
  return new TableCell({
    borders: BORDERS,
    width: { size: widthDxa, type: WidthType.DXA },
    shading: { fill: HEADER_FILL, type: ShadingType.CLEAR, color: "auto" },
    margins: CELL_MARGINS,
    children: [
      new Paragraph({ children: [new TextRun({ text, bold: true })] }),
    ],
  });
}

function textCell(text, widthDxa) {
  return new TableCell({
    borders: BORDERS,
    width: { size: widthDxa, type: WidthType.DXA },
    margins: CELL_MARGINS,
    children: [
      new Paragraph({
        children: [new TextRun({ text: text === null || text === undefined ? "" : String(text) })],
      }),
    ],
  });
}

function promptContentTable(promptText, contentValue, natureTable = null) {
  const contentChildren = prose(contentValue);

  if (natureTable && Array.isArray(natureTable) && natureTable.length > 0) {
    contentChildren.push(
      new Paragraph({ children: [new TextRun("")], spacing: { before: 120, after: 60 } })
    );
    contentChildren.push(buildNatureTable(natureTable));
  }

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [CONTENT_WIDTH],
    rows: [
      new TableRow({ children: [promptCell(promptText)] }),
      new TableRow({ children: [contentCell(contentChildren)] }),
    ],
  });
}

function buildNatureTable(rows) {
  const innerWidth = CONTENT_WIDTH - 240;
  const cols = [
    Math.round(innerWidth * 0.15),
    Math.round(innerWidth * 0.26),
    Math.round(innerWidth * 0.17),
    Math.round(innerWidth * 0.22),
  ];
  cols.push(innerWidth - cols.reduce((a, b) => a + b, 0));

  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      headerCell("Step", cols[0]),
      headerCell("Personal data collected", cols[1]),
      headerCell("Stored?", cols[2]),
      headerCell("Who has access", cols[3]),
      headerCell("Retention", cols[4]),
    ],
  });

  const dataRows = rows.map(r =>
    new TableRow({
      children: [
        textCell(r.step, cols[0]),
        textCell(r.data, cols[1]),
        textCell(r.stored, cols[2]),
        textCell(r.access, cols[3]),
        textCell(r.retention, cols[4]),
      ],
    })
  );

  return new Table({
    width: { size: innerWidth, type: WidthType.DXA },
    columnWidths: cols,
    rows: [headerRow, ...dataRows],
  });
}

function buildRiskTable(step5) {
  const cols = [4680, 1560, 1560, 1560];
  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      headerCell("Describe source of risk and nature of potential impact on individuals. Include associated compliance and corporate risks as necessary.", cols[0]),
      headerCell("Likelihood of harm", cols[1]),
      headerCell("Severity of harm", cols[2]),
      headerCell("Overall risk", cols[3]),
    ],
  });

  const purposePhrase = step5.purposePhrase && step5.purposePhrase.trim().length > 0
    ? step5.purposePhrase.trim()
    : "[INSERT PURPOSE]";

  const risks = Array.isArray(step5.risks) ? step5.risks : [];
  const dataRows = risks.map(r => {
    let desc = r.description || "";
    desc = desc.replace("[INSERT PURPOSE]", purposePhrase);
    return new TableRow({
      children: [
        textCell(desc, cols[0]),
        textCell(r.likelihood || "", cols[1]),
        textCell(r.severity || "", cols[2]),
        textCell(r.overall || "", cols[3]),
      ],
    });
  });

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: cols,
    rows: [headerRow, ...dataRows],
  });
}

function buildMitigationTable(step6) {
  const promptText = "**Identify additional measures you could take to reduce or eliminate risks identified as medium or high risk in step 5**";
  const cols = [2000, 3360, 1500, 1300, 1200];

  const promptRow = new TableRow({
    children: [
      new TableCell({
        borders: BORDERS,
        width: { size: CONTENT_WIDTH, type: WidthType.DXA },
        shading: { fill: PROMPT_FILL, type: ShadingType.CLEAR, color: "auto" },
        margins: CELL_MARGINS,
        columnSpan: 5,
        children: [new Paragraph({ children: parseRuns(promptText) })],
      }),
    ],
  });

  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      headerCell("Risk", cols[0]),
      headerCell("Options to reduce or eliminate risk", cols[1]),
      headerCell("Effect on risk", cols[2]),
      headerCell("Residual risk", cols[3]),
      headerCell("Measure approved", cols[4]),
    ],
  });

  let dataRows;
  if (!Array.isArray(step6) || step6.length === 0) {
    dataRows = [
      new TableRow({
        children: [
          new TableCell({
            borders: BORDERS,
            width: { size: CONTENT_WIDTH, type: WidthType.DXA },
            margins: CELL_MARGINS,
            columnSpan: 5,
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "No risks rated medium or high in Step 5, so no mitigation entries are required.",
                    italics: true,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ];
  } else {
    dataRows = step6.map(m =>
      new TableRow({
        children: [
          textCell(m.risk, cols[0]),
          textCell(m.options, cols[1]),
          textCell(m.effect, cols[2]),
          textCell(m.residual, cols[3]),
          textCell(m.approved, cols[4]),
        ],
      })
    );
  }

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: cols,
    rows: [promptRow, headerRow, ...dataRows],
  });
}

function buildSignOffTable(step7) {
  const cols = [2800, 3560, 3000];
  const s = step7 || {};
  const placeholder = (v) => (v && String(v).trim().length > 0 ? String(v) : "[To be completed]");
  const optional = (v) => (v && String(v).trim().length > 0 ? String(v) : "");

  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      headerCell("Item", cols[0]),
      headerCell("Role / position / date", cols[1]),
      headerCell("Notes", cols[2]),
    ],
  });

  const stdRow = (item, value, notes) =>
    new TableRow({
      children: [
        textCell(item, cols[0]),
        textCell(value, cols[1]),
        textCell(notes, cols[2]),
      ],
    });

  const spanRow = (label, body) =>
    new TableRow({
      children: [
        textCell(label, cols[0]),
        new TableCell({
          borders: BORDERS,
          width: { size: cols[1] + cols[2], type: WidthType.DXA },
          margins: CELL_MARGINS,
          columnSpan: 2,
          children: [new Paragraph({ children: [new TextRun(body)] })],
        }),
      ],
    });

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: cols,
    rows: [
      headerRow,
      stdRow("Measures approved by:", placeholder(s.measuresApprovedBy),
        "Integrate actions back into project plan, with date and responsibility for completion"),
      stdRow("Residual risks approved by:", placeholder(s.residualRisksApprovedBy),
        "If accepting any residual high risk, consult the ICO before going ahead"),
      stdRow("DPO advice provided:", placeholder(s.dpoAdviceProvided),
        "DPO should advise on compliance, step 6 measures and whether processing can proceed"),
      spanRow("Summary of DPO advice:", optional(s.dpoAdviceSummary)),
      stdRow("DPO advice accepted or overruled by:", placeholder(s.dpoAdviceAcceptedBy),
        "If overruled, you must explain your reasons"),
      spanRow("Comments:", optional(s.dpoAdviceComments)),
      stdRow("Consultation responses reviewed by:", placeholder(s.consultationReviewedBy),
        "If your decision departs from individuals' views, you must explain your reasons"),
      spanRow("Comments:", optional(s.consultationComments)),
      stdRow("This DPIA will be kept under review by:", placeholder(s.reviewedBy),
        "The DPO should also review ongoing compliance with DPIA"),
    ],
  });
}

function buildControllerTable(controller) {
  const cols = [3200, 6160];
  const c = controller || {};
  const row = (label, value) =>
    new TableRow({
      children: [
        new TableCell({
          borders: BORDERS,
          width: { size: cols[0], type: WidthType.DXA },
          shading: { fill: PROMPT_FILL, type: ShadingType.CLEAR, color: "auto" },
          margins: CELL_MARGINS,
          children: [new Paragraph({ children: [new TextRun({ text: label, bold: true })] })],
        }),
        textCell(value, cols[1]),
      ],
    });
  const controllerName = c.name && c.name.trim() ? c.name : "[Name of controller]";
  const dpoValue = c.dpo && c.dpo.trim() ? c.dpo : "";
  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: cols,
    rows: [
      row("Name of controller", controllerName),
      row("Subject/title of DPIA", c.subject || ""),
      row("Name of DPO", dpoValue),
    ],
  });
}

// Main

function buildDoc(payload) {
  const children = [];

  const orgLine = payload.controller && payload.controller.orgName && String(payload.controller.orgName).trim()
    ? String(payload.controller.orgName).trim().toUpperCase()
    : null;
  if (orgLine) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 0 },
      children: [new TextRun({ text: orgLine, bold: true, size: 32, font: "Arial" })],
    }));
  }
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: orgLine ? 60 : 0, after: 240 },
    children: [new TextRun({ text: "DATA PROTECTION IMPACT ASSESSMENT", bold: true, size: 28, font: "Arial" })],
  }));

  children.push(sectionHeading("Controller details"));
  children.push(buildControllerTable(payload.controller));

  children.push(sectionHeading("Step 1: Identify the need for a DPIA"));
  children.push(promptContentTable(
    "Explain broadly what project aims to achieve and what type of processing it involves. You may find it helpful to refer or link to other documents, such as a project proposal. Summarise why you identified the need for a DPIA.  Describe the boundary lines of the DPIA and what is covered by the DPIA – some elements may be covered by a separate DPIA.",
    payload.step1
  ));

  children.push(sectionHeading("Step 2: Describe the processing"));
  const step2 = payload.step2 || {};
  children.push(promptContentTable(
    "**Describe the nature of the processing:** how will you collect, use, store and delete data? What is the source of the data? Will you be sharing data with anyone? You might find it useful to refer to a flow diagram or other way of describing data flows including data entry and exit points and location. Are any types of processing identified as likely high risk?",
    step2.nature,
    step2.natureTable
  ));
  children.push(new Paragraph({ children: [new TextRun("")], spacing: { before: 120 } }));
  children.push(promptContentTable(
    "**Describe the scope of the processing:** what is the nature of the data, and does it include special category or criminal offence data? How much data will you be collecting and using? How often? How long will you keep it? How many individuals are affected? What geographical area does it cover?",
    step2.scope
  ));
  children.push(new Paragraph({ children: [new TextRun("")], spacing: { before: 120 } }));
  children.push(promptContentTable(
    "**Describe the context of the processing:** what is the nature of your relationship with the individuals? How much control will they have? Would they expect you to use their data in this way? Do they include children or other vulnerable groups? Are there prior concerns over this type of processing or security flaws? Is it novel in any way? What is the current state of technology in this area? Are there any current issues of public concern that you should factor in? Are there any approved codes of conduct or certification scheme that apply?",
    step2.context
  ));
  children.push(new Paragraph({ children: [new TextRun("")], spacing: { before: 120 } }));
  children.push(promptContentTable(
    "**Describe the purposes of the processing:** what do you want to achieve? What is the intended effect on individuals? What are the benefits of the processing – for your organisation and more broadly (e.g. for society)?",
    step2.purposes
  ));

  children.push(sectionHeading("Step 3: Consultation process"));
  children.push(promptContentTable(
    "**Consider how to consult with relevant stakeholders:** describe when and how you will seek individuals' views – or justify why it's not appropriate to do so.  Who else do you need to involve within your organisation? Do you need to ask your processors to assist? Do you plan to consult information security experts, or any other experts?",
    payload.step3
  ));

  children.push(sectionHeading("Step 4: Assess necessity and proportionality"));
  children.push(promptContentTable(
    "**Describe compliance and proportionality measures, in particular:** what is your lawful basis for processing? Does the processing actually achieve your purpose? Is there another way to achieve the same outcome? How will you prevent function creep? How will you ensure data quality and data minimisation? What information will you give individuals? How will you help to support their rights? What measures do you take to ensure processors comply? How do you safeguard any international transfers?",
    payload.step4
  ));

  children.push(sectionHeading("Step 5: Identify and assess risks"));
  children.push(buildRiskTable(payload.step5 || {}));

  children.push(sectionHeading("Step 6: Identify measures to reduce risk"));
  children.push(buildMitigationTable(payload.step6));

  children.push(sectionHeading("Step 7: Sign off and record outcomes"));
  children.push(buildSignOffTable(payload.step7));

  return new Document({
    styles: {
      default: {
        document: { run: { font: "Arial", size: 22 } },
      },
      paragraphStyles: [
        {
          id: "Heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { size: 32, bold: true, font: "Arial", color: "000000" },
          paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 0 },
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        children,
      },
    ],
  });
}

async function main() {
  const [inputPath, outputPath] = process.argv.slice(2);
  if (!inputPath || !outputPath) {
    console.error("Usage: node generate_dpia.js <input.json> <output.docx>");
    process.exit(1);
  }

  const payload = JSON.parse(fs.readFileSync(inputPath, "utf8"));
  const doc = buildDoc(payload);
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outputPath, buffer);
  console.log(`Wrote ${outputPath} (${buffer.length} bytes)`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
