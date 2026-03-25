#!/usr/bin/env node

import "dotenv/config";
import { XMLParser } from "fast-xml-parser";

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;

const KEYWORDS = [
  ".net developer",
  "dotnet developer",
  "full stack .net developer",
  "sr .net developer",
  "software engineer .net",
];

const NET_TERMS = [".net", "dotnet", "dot net", "asp.net", "c#", "csharp"];

function isNetJob(title = "") {
  return NET_TERMS.some(t => title.toLowerCase().includes(t));
}

// ── 1. JOBS SEARCH API (LinkedIn, Indeed, ZipRecruiter, Glassdoor) ───────────
async function fetchJSearchAPI() {
  console.log("\n== JOBS SEARCH API (LinkedIn + Indeed + ZipRecruiter + Glassdoor) ==");
  console.log("   Contract | All locations | Last 24h\n");

  for (const kw of KEYWORDS) {
    try {
      const res = await fetch("https://jobs-search-api.p.rapidapi.com/getjobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-rapidapi-host": "jobs-search-api.p.rapidapi.com",
          "x-rapidapi-key": RAPIDAPI_KEY,
        },
        body: JSON.stringify({
          search_term: kw,
          location: "USA",
          country_indeed: "USA",
          results_wanted: 10,
          site_name: ["indeed", "linkedin", "zip_recruiter", "glassdoor"],
          job_type: "contract",
          linkedin_fetch_description: false,
          hours_old: 24,
        }),
      });

      const data = await res.json();
      const jobs = (data.jobs || []).filter(j => isNetJob(j.job_title || j.title || ""));

      console.log(`  "${kw}" — ${jobs.length} .NET result(s)`);
      if (jobs.length === 0) { console.log("  No matching results.\n"); continue; }

      jobs.slice(0, 5).forEach((j, i) => {
        const title    = j.job_title || j.title || "N/A";
        const company  = j.company || j.employer_name || "N/A";
        const location = j.location || `${j.job_city || ""} ${j.job_state || ""}`.trim() || "N/A";
        const source   = j.site || j.job_publisher || "N/A";
        const posted   = j.date_posted || j.job_posted_at_datetime_utc?.split("T")[0] || "N/A";
        const link     = j.job_url || j.job_apply_link || "N/A";

        console.log(`\n    ${i + 1}. ${title}`);
        console.log(`       Company:  ${company}`);
        console.log(`       Location: ${location}`);
        console.log(`       Source:   ${source}`);
        console.log(`       Posted:   ${posted}`);
        console.log(`       Apply:    ${link}`);
      });
      console.log();
    } catch (e) {
      console.error(`  Error fetching "${kw}": ${e.message}`);
    }
  }
}

// ── 2. INDEED RSS (fallback, contract, last 24h) ─────────────────────────────
async function fetchIndeed() {
  console.log("\n== INDEED RSS (contract, last 24h) ==\n");
  const parser = new XMLParser();

  const searches = [
    { kw: '".net developer"',            label: ".net developer" },
    { kw: '"dotnet developer"',          label: "dotnet developer" },
    { kw: '"full stack .net developer"', label: "full stack .net developer" },
    { kw: '"sr .net developer"',         label: "sr .net developer" },
    { kw: '"c# developer"',              label: "c# developer" },
    { kw: '"asp.net developer"',         label: "asp.net developer" },
  ];

  for (const { kw, label } of searches) {
    const url = `https://www.indeed.com/rss?q=${encodeURIComponent(kw)}&jt=contract&fromage=1&sort=date`;
    try {
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
      const xml = await res.text();
      const parsed = parser.parse(xml);
      const items = parsed?.rss?.channel?.item || [];
      const filtered = (Array.isArray(items) ? items : [items])
        .filter(j => isNetJob(j.title))
        .slice(0, 5);

      if (filtered.length === 0) continue;
      console.log(`  [${label}] — ${filtered.length} result(s)`);
      filtered.forEach((j, i) => {
        console.log(`\n    ${i + 1}. ${j.title}`);
        console.log(`       Company: ${j.source || "N/A"}`);
        console.log(`       Posted:  ${j.pubDate || "N/A"}`);
        console.log(`       Apply:   ${j.link}`);
      });
      console.log();
    } catch (e) {
      console.error(`  Error: ${e.message}`);
    }
  }
}

export async function printJobLinks() {
  console.log("\n========================================");
  console.log(" Contract Job Search — Sr .NET Developer");
  console.log(" All locations | Contract only | Last 24h");
  console.log("========================================");

  await fetchJSearchAPI();
  await fetchIndeed();

  console.log("\n== DICE (contract, posted today) ==");
  console.log("Open these links in your browser:\n");
  KEYWORDS.forEach(kw => {
    console.log(`  "${kw}"`);
    console.log(`  https://www.dice.com/jobs?q=${encodeURIComponent(kw)}&employmentType=CONTRACTS&datePosted=ONE\n`);
  });

  console.log("\nTip: Run 'node kiro-cli.js --tailor jd.txt' to tailor your resume to any role.\n");
}
