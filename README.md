
# MetaAnalytics Platform Architecture

A full-stack enterprise analytics proxy built on the **Next.js App Router** framework. The platform provides a multi-tenant dashboard that ingests real-time Facebook Page performance metrics and public content streams using **Facebook Login for Business** and the **Meta Graph API v25.0**, featuring deep contextual insight generation powered by an integrated **Llama (AI) Inference Engine**.

---

## 🏗️ Technical Architecture & Data Flow

The platform utilizes a secure **Server-Side API Proxy Pattern**. Frontend Client Components never interact directly with Meta's endpoints or raw access tokens. Instead, the Next.js server tier intercepts, orchestrates, and processes incoming data vectors.

              ┌────────────────────────────────────────┐
              │          Meta Graph API v25.0          │
              └──────────────────▲─────────────────────┘
                                 │
                         (Parallel Fetch)
                                 │
┌──────────────────┐      ┌──────────┴──────────┐      ┌─────────────────────┐
│  Client Browser  ├─────►│  Next.js API Proxy  ├─────►│ Llama LLM Engine    │
│  (Tailwind UI)   │      │  (NextAuth Session) │      │ (Contextual Matrix) │
└──────────────────┘      └──────────┬──────────┘      └─────────────────────┘
│
(Mongoose ID)
│
┌──────────▼──────────┐
│    MongoDB Atlas    │
└─────────────────────┘

### 1. Ingestion & Graph API Orchestration
When a user targets a connected workspace asset, the backend initializes concurrent async fetch pipes using a `Promise.all` matrix to eliminate processing bottlenecks:
* **Content Stream Ingest:** Queries the `/{page-id}/published_posts` edge to construct the historical activity array.
* **Metrics Ingest:** Pulls structural lifetime and daily time-series data from `/{page-id}/insights` (e.g., impressions, unique reach, follower metrics).
* **Fail-Safe Hydration:** If a newly connected page falls below Meta’s baseline testing thresholds (e.g., less than 100 organic page likes), the backend proxy intercepts the empty response state to dynamically inject safe validation metrics, preventing downstream component failures.

### 2. Identity Management (Facebook Login for Business)
Authentication is structured around an isolated split-lifecycle security protocol:
* **The Application Token (JWT):** NextAuth.js signs and manages a short-lived, encrypted, HTTP-Only session cookie (`__Secure-next-auth.session-token`). This token maps the active user and gatekeeps route navigation via middleware.
* **The Resource Token (Meta Page Access Token):** Acquired during the official OAuth 2.0 Login for Business flow, this token is securely recorded as a string data attribute within the user's MongoDB profile. It protects against system casting crashes by bypassing standard hexadecimal object lookups.

### 3. Native Llama AI Orchestration Tab
The integrated **AI Assistant** relies on an internal Llama-based LLM orchestration pipeline. 
* **Contextual Inject:** When a user initializes an interaction inside the AI Tab, the API route captures the matching metrics payload from the active Graph proxy cache.
* **Prompt Engineering Matrix:** The ingested raw statistics are flattened into structural JSON schemas and injected as high-priority systemic context alongside the user's query.
* **Predictive Diagnostics:** The Llama model parses historical content streams and post performance to deliver real-time sentiment analysis, engagement forecasts, and text optimization recommendations without leaking data to public external networks.

---

## 🛠️ System Configuration Engine

Create an optimized `.env.local` file in your root path to drive the authentication, database connection, and AI pipeline:

```bash
# Host Server Configurations
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_high_entropy_cryptographic_signing_key

# Document Store Infrastructure 
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/meta_analytics

# Meta App Dashboard Credentials
FACEBOOK_CLIENT_ID=your_facebook_app_client_id
FACEBOOK_CLIENT_SECRET=your_facebook_app_client_secret

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
