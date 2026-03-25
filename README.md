# Job Search CLI

AI-powered resume tailoring and job search tool built with Node.js + Groq.

## Features
- Tailor your resume to any job description in seconds
- Search for .NET contract jobs across LinkedIn, Indeed, Dice, ZipRecruiter
- Powered by Llama 3.3 70B via Groq API

## Setup

```bash
npm install
cp .env.example .env   # add your GROQ_API_KEY and RAPIDAPI_KEY
```

## Usage

```bash
# Tailor resume to a job description
node kiro-cli.js --tailor jd.txt

# Search for .NET contract jobs
node kiro-cli.js --jobs
```

## Requirements
- Node.js 18+
- [Groq API key](https://console.groq.com)
- [RapidAPI key](https://rapidapi.com) (for job search)
