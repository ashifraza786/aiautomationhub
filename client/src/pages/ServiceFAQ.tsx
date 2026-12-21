export const serviceCopy: Record<
  string,
  {
    title: string;
    pilot?: string;
    desc: string;
    cta: string;
    questions: string[][];
    url: string;
    label: string;
  }
> = {
  reception: {
    title: "AI receptionist for missed calls",
    desc: "When your front desk closes, callers still need an answer. An AI receptionist can check available appointments, offer a slot and send requests that need a decision to your team.",
    cta: "Plan your call flow",
    pilot:
      "Compare similar weeks before and during a pilot. Divide confirmed bookings from missed calls by the number of unique missed callers. Count repeat calls once.",
    questions: [
      [
        "What if two people ask for the same slot?",
        "Check availability again before confirming. If the calendar cannot confirm a booking, collect a callback request and tell the caller the slot is still pending.",
      ],
      [
        "Which calls should go to a person?",
        "Set rules for urgent requests, complaints and questions outside your approved answers. Agree who receives each type of call and what to do when nobody is available.",
      ],
    ],
    url: "/solutions/ai-automation",
    label: "AI agents and workflow automation",
  },
  payments: {
    title: "Automated reminders for overdue invoices",
    desc: "A customer pays part of an invoice just before a reminder goes out. Match receipts and credits first so the message asks for the remaining balance and shows the correct due date.",
    cta: "Review your invoice process",
    pilot:
      "Compare invoices with the same payment terms. Track median days past due for settled invoices alongside the number still unpaid, so open balances stay visible.",
    questions: [
      [
        "What happens if a customer disputes an invoice?",
        "Pause reminders for that invoice and assign the dispute to accounts. Resume only after a reviewer confirms the amount due.",
      ],
      [
        "Can we start without sending messages?",
        "Yes. Generate a draft list and compare it with the accounts ledger. Check paid invoices, partial payments and credits before enabling delivery.",
      ],
    ],
    url: "/services/analytics",
    label: "Payment reconciliation dashboards",
  },
  access: {
    title: "After-hours access monitoring for businesses",
    desc: "A warehouse door opens after the last shift. Compare the entry time with approved shifts and maintenance visits so the duty manager can check unexpected activity.",
    cta: "Map your access rules",
    pilot:
      "Measure the time between each alert and the first response. Track how often approved entries trigger alerts to see which rules need adjusting.",
    questions: [
      [
        "Does an alert prove unauthorised entry?",
        "No. An entry outside scheduled hours needs review. The manager checks shift changes, approved visitors and maintenance records before escalating.",
      ],
      [
        "Who should see access records?",
        "Limit access to authorised reviewers for the relevant site. Agree which fields are necessary and how long to keep them before connecting a live feed.",
      ],
    ],
    url: "/services/consulting",
    label: "Technology consulting for operations",
  },
  energy: {
    title: "Energy and equipment monitoring",
    desc: "A packaging line stops for the night, but the meter still shows a steady draw. Compare readings with the shutdown schedule and send a technician the equipment ID and time of the change.",
    cta: "Plan a monitoring pilot",
    pilot:
      "Compare kilowatt-hours per idle hour for the same machine across similar shifts. Exclude planned maintenance and record any gaps in meter readings.",
    questions: [
      [
        "Can we start with one machine?",
        "Yes. Choose a machine with a reliable meter and a known operating schedule. Record its normal idle use before setting an alert threshold.",
      ],
      [
        "Will an alert shut down equipment?",
        "This example creates an inspection task. An authorised technician checks the equipment and follows the site’s safety procedures before taking action.",
      ],
    ],
    url: "/services/ai-iot",
    label: "AI and IoT integration",
  },
  inventory: {
    title: "Inventory and expiry date tracking",
    desc: "Before placing a new order, check which batches will expire, what customers have reserved and which deliveries are confirmed. Give buyers a suggested quantity they can review.",
    cta: "Review your stock process",
    pilot:
      "For one product group, compare stockout days and the cost of expired units over equal periods. Review both figures before changing reorder levels.",
    questions: [
      [
        "How do we handle a late delivery?",
        "Update the expected delivery date and recalculate stock available before the next order arrives. Flag any shortage for the buyer to review.",
      ],
      [
        "What if we only track total stock?",
        "Start with a count and a list of confirmed orders. Add batch IDs, quantities and expiry dates for one product group before relying on expiry alerts.",
      ],
    ],
    url: "/solutions/erp-business-systems",
    label: "ERP and inventory management",
  },
  AIAutomation: {
    title: "AI agents and workflow automation",
    desc: "When an enquiry arrives, an AI agent can summarise the request, update your CRM and assign a follow-up. You decide which replies need approval before they go out.",
    cta: "Discuss an AI workflow",
    questions: [
      [
        "Which task should we automate first?",
        "Choose a frequent task with a clear trigger and a result you can check. For example, compare the number of unassigned enquiries before and after a lead routing pilot.",
      ],
      [
        "What happens if the agent is unsure?",
        "We can send incomplete or conflicting requests to a person with the original message attached. Your team can review the details before contacting the customer.",
      ],
    ],
    url: "/solutions/reception",
    label: "AI receptionist for missed calls",
  },
  BussinessGrowth: {
    title: "Digital marketing and lead management",
    desc: "See which campaigns bring in enquiries and what happens next. We connect landing pages, lead forms and follow-up tasks so your sales team can track each conversation.",
    cta: "Review your lead process",
    questions: [
      [
        "How can we tell which campaigns bring qualified leads?",
        "Record the campaign on each enquiry and agree on what counts as qualified. Compare cost per qualified lead across campaigns over the same period.",
      ],
      [
        "Can we start with an existing website?",
        "Yes. Start with one landing page and trace a test enquiry from the form to the person responsible for follow-up. That shows where tracking or ownership is missing.",
      ],
    ],
    url: "/solutions/websites-digital-solutions",
    label: "Website and landing page development",
  },
  CustomSoftware: {
    title: "Custom software development for business teams",
    desc: "When approvals get lost in spreadsheets and email, we build a shared workspace where staff can submit requests, managers can review them and everyone can see the next step.",
    cta: "Plan a custom application",
    questions: [
      [
        "Should we build a custom tool or adapt one we use?",
        "Check whether your current software can handle the approval rules, access levels and reports you need. A custom tool makes sense when important gaps still require manual work.",
      ],
      [
        "What should we bring to the first call?",
        "Bring a blank form or a redacted spreadsheet, the steps one request follows and an example of an exception. Leave out passwords and customer details.",
      ],
    ],
    url: "/services/consulting",
    label: "Technology consulting",
  },
  ERPBussinessSystem: {
    title: "Custom ERP and CRM development",
    desc: "Give sales, warehouse and finance teams a shared view of each order. Connect customer records, stock movements and invoices so staff can check delivery and payment status in one place.",
    cta: "Discuss your ERP needs",
    questions: [
      [
        "Can we roll out one module at a time?",
        "Yes. Start with a process such as order entry and stock allocation. Agree which system owns each record before adding invoicing or customer support.",
      ],
      [
        "How do we check migrated records?",
        "Test a sample import first. Compare customer counts, stock balances and unpaid invoices with the source records, then resolve differences before switching over.",
      ],
    ],
    url: "/solutions/inventory",
    label: "Inventory and expiry tracking",
  },
  WebsitesDigitalSolutions: {
    title: "Website and web app development",
    desc: "We build business websites, online stores and customer portals. Start with the action your visitors need to take, from requesting a quote to checking an order on their phone.",
    cta: "Plan your website",
    questions: [
      [
        "Do we need a website or a web app?",
        "A website can explain services and collect enquiries. A web app is useful when customers need to sign in, manage bookings or view their own records.",
      ],
      [
        "How do you handle existing pages during a redesign?",
        "Map the current URLs, keep useful addresses and plan redirects for pages that move. Test forms, mobile navigation and the most important visitor journeys before launch.",
      ],
    ],
    url: "/solutions/business-growth",
    label: "Digital marketing and lead management",
  },
  "ai-iot": {
    title: "AI and IoT integration for equipment monitoring",
    desc: "Connect sensor readings to maintenance tasks. A cold room temperature spike, for example, can trigger a second check before the shift lead receives an alert.",
    cta: "Ask about sensor integration",
    questions: [
      [
        "Can we use our existing sensors?",
        "Check the device model, gateway and available data formats. A sample export with timestamps and units helps us assess compatibility.",
      ],
      [
        "How do we avoid unnecessary alerts?",
        "Define how long a reading must stay outside its range and what other signals to check. Test those rules against known events before notifying staff.",
      ],
    ],
    url: "/solutions/energy",
    label: "Energy and equipment monitoring",
  },
  analytics: {
    title: "Data analytics and business intelligence",
    desc: "When sales and bank deposits disagree, a dashboard can show which invoices are unpaid, refunded or still settling. We connect your records and define each metric with your finance team.",
    cta: "Discuss a reporting problem",
    questions: [
      [
        "Which data sources should we connect first?",
        "Start with two records that answer one question. For payment reconciliation, use invoices and receipts with a shared order reference.",
      ],
      [
        "How can we trust dashboard totals?",
        "Choose a closed reporting period and compare the dashboard with an approved report. Check date cutoffs, duplicate records and refunds before expanding access.",
      ],
    ],
    url: "/solutions/erp-business-systems",
    label: "ERP and CRM development",
  },
  consulting: {
    title: "Technology consulting for business operations",
    desc: "Before buying software, trace one order from enquiry to dispatch. We compare changes to your current tools, integrations and custom development against cost, risk and staff time.",
    cta: "Discuss your software options",
    questions: [
      [
        "What should we prepare for a workshop?",
        "Invite the people who handle the work. Bring a simple process outline and a redacted example of a delay or error that keeps happening.",
      ],
      [
        "How should we judge a pilot?",
        "Choose one measurable outcome, such as manual handoffs per order. Record the starting value and agree what improvement would justify a wider rollout.",
      ],
    ],
    url: "/solutions/custom-software",
    label: "Custom software development",
  },
};
export function ServiceFAQ({ service }: { service: string }) {
  const item = serviceCopy[service];
  if (!item) return null;
  return (
    <section
      aria-labelledby="service-questions"
      className="border-t border-border bg-background text-foreground"
    >
      <div className="mx-auto max-w-4xl px-5 py-14 sm:px-10">
        <h2 id="service-questions" className="mb-7 text-3xl sm:text-4xl">
          Questions before you start
        </h2>
        {item.questions.map(([q, a]) => (
          <details key={q} className="border-b border-border py-5">
            <summary className="cursor-pointer text-lg font-semibold">
              {q}
            </summary>
            <p className="mt-3 leading-7 text-muted-foreground">{a}</p>
          </details>
        ))}
        <a
          className="mt-7 inline-block font-semibold text-primary underline underline-offset-4"
          href={item.url}
        >
          {item.label} →
        </a>
      </div>
    </section>
  );
}
