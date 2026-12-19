# Contact / consultation form notes

Source: supplied `08-TECHNICAL-ARCHITECTURE/Forms.json`, plus the supplied `/contact` copy.
**No backend is configured.** There is no endpoint, CRM, mailbox, booking calendar or
environment variable wired up in this site, and no contact email, phone or address was
supplied. Do not claim a message was sent, a meeting booked or a reply time. Until an
endpoint exists the form should either be visibly disabled/demo-labelled, or fail
explicitly on submit. Supplied `/contact` copy says a meeting is confirmed only when a
calendar invitation is received, and: "Keep account numbers, passwords and private
records out of this form." Keep that line on the form.

## What Forms.json actually contains

It is **not** a contact-form schema. It has no name, email, company, message, consent,
field types, required flags, options or validation. It is a map of 70 routes
(52 services + 18 industries) to short lowercase qualification prompts for that route:
one route-specific prompt first, then the shared prompts for its practice. Home, core,
index, market, guide and practice-overview routes have no entry, so a plain `/contact`
visit has no supplied qualification fields at all.

Suggested UI use (design decision, not supplied fact): keep the base form short
(name, work email, company, service/decision, short description, consent), prefill the
selected service when arriving from a service or industry page, and show that route's
prompts below as optional labelled text/select inputs rather than 6-9 mandatory fields.
Capitalise the prompts for labels; do not invent option lists, revenue bands, deadlines
or prices for them. Server-side validation, consent recording, spam protection and
delivery all still need building once a backend is chosen.

## Supplied prompts by practice

### Accounting and bookkeeping

Shared for every route in this group: accounting software, entities, monthly transactions, bank accounts, backlog, reporting needs.

| Route | Route-specific first prompt |
| --- | --- |
| `/services/monthly-bookkeeping` | monthly transactions and bank accounts |
| `/services/catch-up-and-clean-up` | last closed month |
| `/services/accounts-payable` | supplier bill volume |
| `/services/accounts-receivable` | billing platform |
| `/services/bank-and-card-reconciliation` | number of bank and card feeds |
| `/services/payroll-accounting` | pay cycles and entities |
| `/services/inventory-accounting` | SKUs and locations |
| `/services/fixed-asset-accounting` | asset classes |
| `/services/group-accounting` | entities and currencies |
| `/services/accounting-systems-and-migration` | source and destination systems |

### Outsourced finance department

Shared for every route in this group: current roles, entities, systems, retained approvals, deadline.

| Route | Route-specific first prompt |
| --- | --- |
| `/services/outsourced-finance-department` | functions to retain internally |
| `/services/financial-controller` | number of preparers |
| `/services/month-end-and-year-end-close` | current days to close |
| `/services/finance-operations` | weekly task volume |
| `/services/finance-transformation` | highest effort handover |

### Financial advisory and FP&A

Shared for every route in this group: revenue band, team size, funding stage, planning horizon, report users, objective.

| Route | Route-specific first prompt |
| --- | --- |
| `/services/fractional-cfo` | funding stage and meeting cadence |
| `/services/budgeting-and-forecasting` | forecast horizon |
| `/services/cash-flow-management` | minimum cash buffer |
| `/services/financial-modelling` | decision alternatives |
| `/services/profitability-and-unit-economics` | customer or product segments |
| `/services/working-capital-management` | credit and stock cycles |
| `/services/management-reporting` | report readers and systems |
| `/services/investor-reporting` | board date |
| `/services/valuation-and-financial-diligence` | transaction purpose |

### Tax and compliance

Shared for every route in this group: entity type, period, authority, existing adviser, deadline.

| Route | Route-specific first prompt |
| --- | --- |
| `/services/us-tax-records` | states of activity |
| `/services/uk-tax-records` | VAT scheme and filing cycle |
| `/services/canadian-tax-records` | provinces and programmes |
| `/services/australian-tax-records` | registered agent arrangements |

### Audit readiness and reporting

Shared for every route in this group: reporting framework, year end, entities, external deadline.

| Route | Route-specific first prompt |
| --- | --- |
| `/services/audit-readiness` | audit timetable |
| `/services/financial-statements` | applicable framework |
| `/services/controls-and-accounting-policies` | process in scope |
| `/services/grant-and-donor-reporting` | funding streams |

### Market research and business intelligence

Shared for every route in this group: sector, geography, buyer segment, competitors, decision, format, deadline.

| Route | Route-specific first prompt |
| --- | --- |
| `/services/market-sizing-and-segmentation` | target buyer and geography |
| `/services/competitor-and-pricing-intelligence` | alternatives in the buying decision |
| `/services/market-entry-research` | entry deadline |
| `/services/customer-research` | audience access |
| `/services/industry-benchmarking` | key metric |
| `/services/company-and-diligence-research` | companies in scope |
| `/services/executive-intelligence-briefs` | monitoring frequency |
| `/services/business-intelligence-dashboards` | data owners |

### AI automation and workflow engineering

Shared for every route in this group: systems, trigger, manual steps, bottleneck, volume, integrations, approval owner, success test.

| Route | Route-specific first prompt |
| --- | --- |
| `/services/automation-audit` | monthly repeat volume |
| `/services/custom-ai-agents` | actions requiring a person |
| `/services/customer-support-chatbots` | handover destination |
| `/services/voice-ai-and-scheduling` | calendar and call volumes |
| `/services/crm-and-sales-automation` | CRM and lead sources |
| `/services/document-processing` | document types and languages |
| `/services/finance-automation` | transaction systems |
| `/services/reporting-automation` | report cycle |
| `/services/knowledge-assistants` | authorised repositories |
| `/services/research-automation` | source licences |
| `/services/api-and-database-integration` | systems to connect |
| `/services/workflow-engineering` | preferred platform |

### Industries

Shared for every route in this group: current systems, decision deadline.

| Route | Route-specific first prompt |
| --- | --- |
| `/industries/startups` | funding stage |
| `/industries/saas` | billing frequency |
| `/industries/technology` | release cycle |
| `/industries/e-commerce` | marketplaces and processors |
| `/industries/retail` | stores and stock locations |
| `/industries/professional-services` | fee basis |
| `/industries/real-estate` | property types |
| `/industries/construction` | active jobs |
| `/industries/nonprofits-and-ngos` | grant cycles |
| `/industries/manufacturing` | production stages |
| `/industries/healthcare` | payer categories |
| `/industries/marketing-and-creative-agencies` | retainers versus projects |
| `/industries/hospitality` | sites and delivery channels |
| `/industries/financial-services` | regulated perimeter |
| `/industries/freelancers` | payment platforms |
| `/industries/consultants` | billing unit |
| `/industries/home-services` | crew size and scheduler |
| `/industries/logistics` | fleet and route structure |

## Gaps for the coordinator

- No base contact fields, consent wording, privacy notice, retention or lawful-basis text supplied (legal drafts were kept out of the published tree).
- No destination mailbox/CRM/booking link, and no verified contact details to show as an alternative.
- No field types or option values (e.g. what the "revenue band" bands are), so free text is the only honest control until the client supplies options.
- Duplicates exist in the source and were preserved above, e.g. monthly bookkeeping asks "monthly transactions and bank accounts" and then "monthly transactions" and "bank accounts" again; dedupe in the UI.
