/**
 * Long-form write-ups for the projects where the interesting part is judgement, not screenshots.
 * Every claim here is checked against the project's own code, docs and commit history.
 * Rendered at /work/[slug]; the slug matches the project's slug in lib/projects.ts.
 */
export interface Decision {
  title: string;
  /** What I did and why. */
  body: string;
  /** What it cost, or what I chose against. */
  tradeoff?: string;
}

export interface CaseStudy {
  slug: string;
  /** One sentence: what it is and the hard part. */
  kicker: string;
  /** Plain status, including what isn't done. */
  status: string;
  facts: { label: string; value: string }[];
  problem: string[];
  decisions: Decision[];
  /** Real bugs, with the cause and the fix. */
  broke?: { title: string; body: string }[];
  /** Where it would fail today, for projects that are deliberately small. */
  limits?: string[];
  change: string[];
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "vaultside",
    kicker:
      "A multi-tenant learning platform where one company's data can't reach another's, because the database refuses, not because every query remembers to filter.",
    status: "Pre-pilot. Built and tested; not yet run by a paying customer.",
    facts: [
      { label: "Stack", value: "Go API, Next.js, PostgreSQL 16, Docker" },
      { label: "Isolation", value: "Row-level security on all 47 tenant tables" },
      { label: "Schema", value: "20 migrations" },
      { label: "Tests", value: "43 Go tests and 32 subtests, run in CI on every push" },
    ],
    problem: [
      "Companies buy a learning platform for their own staff, but it runs on shared infrastructure. Three requirements shaped every decision.",
      "Isolation has to be absolute: one company seeing another's people or results is a contract-ending incident. Enterprise customers expect to sign in through their own identity provider and to have staff added and removed automatically. And compliance teams need a record of what happened that nobody, including the application, can quietly rewrite.",
    ],
    decisions: [
      {
        title: "Tenant isolation in the database, not in the queries",
        body:
          "Every tenant table has a PostgreSQL row-level security policy keyed on app.tenant_id. Each request opens a transaction and sets the tenant and user with set_config(…, true), so the values end with the transaction and can't leak to the next request that borrows the same pooled connection. The API connects as app_rw, a role that doesn't own the tables and can't bypass the policies.",
        tradeoff:
          "Every request pays for a transaction, and the two lookups that must happen before the tenant is known (finding a tenant from its URL, finding a session from its cookie) go through narrow SECURITY DEFINER functions instead. In return, a query that forgets its WHERE tenant_id = … returns nothing instead of another company's data.",
      },
      {
        title: "Append-only where history matters",
        body:
          "The audit log, learning records (xAPI statements), XP ledger, attestations and certificate events can be inserted and read but never updated or deleted by the application role, so even a bug in the API can't rewrite them.",
        tradeoff: "Corrections have to be new rows, not edits, so anything that reports on these tables reads history rather than a single current value.",
      },
      {
        title: "Single sign-on that doesn't care which provider you use",
        body:
          "OIDC reads each provider's discovery document and SAML accepts any standard metadata file, so moving a customer between Entra ID, Okta or Keycloak is one database row, not a code change. SCIM 2.0 provisions users and groups (groups become teams), and deprovisioning someone revokes their open sessions immediately. Providers disagree about where they put the email address, so SAML login tries four places in a fixed order.",
      },
      {
        title: "SCORM courses without third-party cookies",
        body:
          "SCORM content runs in an iframe and expects a synchronous JavaScript API, and browsers increasingly block cookies in iframes. A small shim keeps a local copy of the course's data so reads and writes stay synchronous, then sends commits to the parent page with postMessage. The API accepts them with a short-lived signed attempt token (four hours) instead of a cookie.",
      },
      {
        title: "AI assistant off by default and auditable",
        body:
          "The assistant sits behind a provider interface. Each tenant's switch starts off, only admins can flip it, and every question is logged with the sources the answer drew on, so a compliance officer can see what was asked and what it was based on.",
        tradeoff: "Only a no-op provider ships today: the plumbing and guardrails come first, the model second.",
      },
    ],
    broke: [
      {
        title: "Onboarding quests duplicated on every request",
        body:
          "Quests are kept unique by a constraint on (user, quest, expiry). Onboarding quests never expire, so their expiry was NULL, and PostgreSQL treats every NULL as different from every other. The constraint never matched, and each request created another copy. The fix gives non-expiring quests a far-future expiry date, 31 December 9999, so the constraint can see the duplicate.",
      },
    ],
    change: [
      "Wire the audit log into every admin action. Today only the AI assistant writes to it; the query for everything else exists, but nothing calls it yet.",
      "Replace that far-future date with UNIQUE NULLS NOT DISTINCT, which PostgreSQL has supported since version 15. A magic date works, but it's the kind of thing the next developer trips over.",
      "Verify sign-in and provisioning against real Entra ID and Okta tenants. Login is tested end to end against Keycloak only; the other two are on the pre-pilot checklist with exact setup steps.",
      "Build an admin screen for SSO. It's API-only today, which works for me and not for a customer's IT team.",
      "Add tracing and a load test before a pilot. The target I set is p95 under 300 ms for the busiest pages at 5,000 active learners per tenant.",
    ],
  },
  {
    slug: "payments-api",
    kicker:
      "A small payments service built around the three things that keep money correct when networks fail: safe retries, verified webhooks and reconciliation.",
    status: "A teaching codebase: in-memory storage and no authentication, by design.",
    facts: [
      { label: "Stack", value: "C#, ASP.NET Core minimal APIs, .NET 8" },
      { label: "Tests", value: "29 xUnit tests, with a fake clock for time rules, run in CI" },
      { label: "Runs locally", value: "A fake payment provider settles payments and sends signed webhooks" },
    ],
    problem: [
      "Payment bugs are rarely on the happy path. A client times out and retries. The provider sends the same webhook twice, out of order, or not at all. Someone posts a fake “payment succeeded”. Each of these either charges a customer twice or loses track of money.",
      "I built this to work through those failure modes end to end. A fake provider makes the whole loop run on a laptop, and a demo script walks through it.",
    ],
    decisions: [
      {
        title: "Idempotency keys as an HTTP filter, scoped per client",
        body:
          "Creating a payment requires an Idempotency-Key header. The key is claimed before any work starts. A retry with the same key and body gets the stored response back byte for byte, marked Idempotent-Replayed. The same key with a different body is refused (422), and a retry while the first is still running is told to wait (409). The body is fingerprinted after parsing, so whitespace and key order don't count as a different request.",
        tradeoff:
          "If something fails unexpectedly, the key is released so the client can retry, which means everything downstream must be idempotent too. So the same client-scoped key goes to the provider: if a charge succeeds but saving it fails, the retry gets that charge back rather than a second one.",
      },
      {
        title: "Webhooks treated as hostile until proven otherwise",
        body:
          "The signature is checked against the raw body, because re-serialising it would break the signature. The timestamp must be within five minutes, to stop replays. Signatures are compared in constant time against every configured secret, so secrets can be rotated without downtime. Events are deduplicated by ID, since providers deliver at least once, and a payment is never moved out of a final state, since they also deliver out of order.",
        tradeoff:
          "Events that are valid but can't be applied still get a 2xx, so the provider stops retrying. That's only safe because reconciliation exists to catch whatever slips through.",
      },
      {
        title: "Reconciliation as a pure function",
        body:
          "A run compares the ledger with the provider's settlement report by provider reference and reports five kinds of mismatch: status, amount, currency, missing from the report, and money settled that the ledger has no record of. Payments still processing are counted as pending, not as errors. Because the reconciler takes data in and returns a result, it's tested without HTTP or storage.",
      },
      {
        title: "Thin endpoints, rules in services",
        body:
          "Endpoints only translate HTTP. Validation, payment rules and status changes live in services that know nothing about HTTP, and IPaymentProvider is the only way out to the processor. Amounts are integers in minor units, never floating point, and currencies must be three-letter ISO 4217 codes.",
      },
    ],
    limits: [
      "Everything is in memory, so a restart forgets payments and idempotency keys. A retry across a restart would then rely entirely on the provider honouring the same key to avoid a second charge.",
      "The idempotency claim is an in-process lock, so it only works on a single instance.",
      "There's no authentication: a client identifies itself with an X-Client-Id header.",
    ],
    change: [
      "Move storage to PostgreSQL, with the idempotency claim as an insert against a unique (client, key) constraint, so it holds across restarts and instances.",
      "Replace the client header with real authentication, and scope keys to the authenticated client.",
      "Run reconciliation on a schedule and alert on discrepancies, rather than on request.",
    ],
  },
];

export const caseStudyFor = (slug: string) => caseStudies.find((c) => c.slug === slug);
