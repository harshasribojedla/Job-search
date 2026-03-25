#!/usr/bin/env node

import fs from "fs";
import path from "path";
import Groq from "groq-sdk";
import { printJobLinks } from "./jobs.js";
import "dotenv/config";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function ask(prompt) {
  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: prompt }],
  });
  return response.choices[0].message.content;
}

function readFolder(dir) {
  let content = "";
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    if (["node_modules", ".git", "package-lock.json"].includes(file)) return;
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) return;
    const ext = path.extname(file);
    if (![".md", ".txt"].includes(ext)) return;
    content += `\n\nFile: ${file}\n${fs.readFileSync(fullPath, "utf-8")}`;
  });
  return content;
}

const args = process.argv.slice(2);
const jobsMode = args.includes("--jobs");
const tailorIndex = args.indexOf("--tailor");
const tailorMode = tailorIndex !== -1;
const jdFile = tailorMode ? args[tailorIndex + 1] : null;
const folderPath = args.find(a => !a.startsWith("--") && a !== jdFile) || ".";

if (jobsMode) {
  await printJobLinks();
  process.exit(0);
}

if (tailorMode) {
  if (!jdFile || !fs.existsSync(jdFile)) {
    console.error("Usage: node kiro-cli.js --tailor <path-to-jd-file.txt>");
    process.exit(1);
  }
  const resumePath = path.join(folderPath, "resume_sample.md");
  if (!fs.existsSync(resumePath)) {
    console.error("resume_sample.md not found in folder:", folderPath);
    process.exit(1);
  }

  const resume = fs.readFileSync(resumePath, "utf-8");
  const jd = fs.readFileSync(jdFile, "utf-8");

  const prompt = `You are a professional resume writer. Tailor the resume below to match the job description.

Instructions:
- Reorder and reword bullet points to highlight skills matching the JD
- Mirror keywords and phrases from the JD naturally into the resume
- Do not fabricate experience or skills not in the original resume
- Keep the same structure and sections
- Output the full tailored resume in markdown format

--- JOB DESCRIPTION ---
${jd}

--- ORIGINAL RESUME ---
${resume}`;

  console.log("Tailoring resume to job description...\n");
  const output = await ask(prompt);
  const outFile = `tailored_resume_${Date.now()}.md`;
  fs.writeFileSync(outFile, output);
  console.log(output);
  console.log(`\nSaved to: ${outFile}`);
  process.exit(0);
}

// Default: analyze project
const projectContent = readFolder(folderPath);
const prompt = `Analyze this project and explain:
1. What this project does
2. Key features
3. Improvements

${projectContent}`;

console.log("Analyzing project...\n");
const output = await ask(prompt);
console.log(output);
