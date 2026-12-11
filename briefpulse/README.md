⚡ BriefPulse: AI Commercial Brief & Compliance Automator

BriefPulse is a modern, full-stack AI workflow application designed for enterprise and commercial operations.
It transforms unstructured meeting notes and campaign briefs into validated, structured executive insights.
Users can extract summaries, assign prioritized action items, and detect sensitive data risks in real time.
The system enforces strict schema validation and compliance governance before persisting records to the cloud.

🚀 Key Architectural Features

• Automated Brief Summarisation Engine: Converts raw operational notes into concise executive summaries.
• Structured Action-Item Extractor: Parses unstructured text into accountable tasks with owners and priority levels (High, Medium, Low).
• Compliance & PII Risk Scanner: Automatically detects and flags Personally Identifiable Information (names, emails, patient data) and unverified claims before review.
• Real-Time Alert Banner System: Surfaces compliance warnings immediately on the dashboard interface.
• Persistent Cloud History Sidebar: Stores and retrieves past brief analyses chronologically for instant auditability.
• Deterministic AI Output Pipeline: Eliminates unpredictable LLM formatting using strict JSON schema enforcement.

🛠️ Tech Stack & Engineering Pipeline

• Frontend (UI Layer): Next.js (App Router) & React with TypeScript.
• Styling & Responsive Layout: Utility-first dark-mode interface built with Tailwind CSS.
• State & Lifecycle Management: Managed via React useState and useEffect hooks.
• AI & Inference Layer: Google GenAI SDK (@google/genai) powered by Gemini 3.5 Flash Lite.
• Structured Output Enforcement: Strict responseSchema and responseMimeType: "application/json" validation.
• Serverless API Route: Next.js Route Handler (/api/analyze) isolating server-side API keys from client exposure.
• Database (Persistence Layer): Supabase (PostgreSQL) Cloud Relational Engine.
• Binary JSON Storage: Stores dynamic action-item arrays and compliance flags using native PostgreSQL JSONB columns.

📐 Database Schema Blueprints

text
  [ briefs Table (PostgreSQL / Supabase) ]
  - id (PK)                [UUID - gen_random_uuid()]
  - title                  [TEXT - NOT NULL]
  - raw_text               [TEXT - NOT NULL]
  - summary                [TEXT]
  - action_items           [JSONB - Array<{ task, owner, priority }>]
  - compliance_flags       [JSONB - Array<string>]
  - created_at             [TIMESTAMPTZ - now()]
Use code with caution.

⚙️ Direct Local Installation Guide


1. Database Setup (Supabase / PostgreSQL)

Execute the relational table creation script inside your Supabase SQL Editor:
sql
CREATE TABLE briefs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  raw_text TEXT NOT NULL,
  summary TEXT,
  action_items JSONB,
  compliance_flags JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
Use code with caution.

2. Environment Configuration

Create a .env.local file in the root directory and configure your Supabase and Gemini credentials:
env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
GEMINI_API_KEY=your_gemini_api_key
Use code with caution.

3. Application Boot Sequence (Next.js)

Open your terminal inside the /briefpulse directory folder and run:
bash
npm install
npm run dev
Use code with caution.
The localized dashboard interface will launch instantly at: http://localhost:3000/
