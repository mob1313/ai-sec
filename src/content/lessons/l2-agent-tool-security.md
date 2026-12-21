# Agents and Tool Security

A chatbot that only returns text can still cause harm. The blast radius grows when the model can search, send mail, open tickets, run queries, or call internal APIs. An agent is a loop: the model plans, chooses a tool, reads the tool result, and plans again. OWASP LLM06:2025 Excessive Agency is the risk that this loop has too much functionality, too many permissions, or too much autonomy.

Prompt injection, including the indirect kind, is often how an agent is steered. Excessive agency is why the steered action is damaging. A model that cannot send mail cannot exfiltrate a mailbox, however clever the injected paragraph.

## Planners, tools, and schemas

A tool is a function the application exposes to the model: a name, a description, a parameter schema, and an implementation. The model does not execute the function. It emits a structured request. The application decides whether to run it.

That split is the security boundary. Descriptions and schemas influence the model. Implementations enforce authorization. If the implementation trusts the model's arguments because "the schema looked valid," the boundary has collapsed.

Planners add multi-step behavior. A user asks to "onboard this vendor." The agent may search a wiki, create a ticket, send mail, and write a CRM note. Each step can be reasonable alone and harmful in combination. Tool results re-enter the prompt, so a poisoned search hit can steer the next call. Memory stores carry facts across sessions, so a poisoned note can steer next week's plan.

```diagram
User goal
   |
   v
Planner / model ---- proposes tool + arguments
   |                         |
   |                         v
   |              Policy: identity, scope, budget, approval
   |                         |
   |                    allow / deny
   |                         |
   |                         v
   |                   Tool implementation
   |                         |
   +----- tool result -------+
   |
   +----- memory read/write
   v
Final answer or next step
```

## Excessive agency: functionality, permissions, autonomy

OWASP breaks excessive agency into three roots.

**Excessive functionality.** The agent can do more than the product needs. A documentation bot that can also delete repositories has a delete path that injection or hallucination can reach. Remove unused tools. Prefer narrow tools over a generic "run this API" tool.

**Excessive permissions.** The tool identity can touch more data or systems than the current user should. A shared service account that reads every tenant's files turns a confused retrieval into a cross-user leak. Run tools as the user, or as a tightly scoped role bound to the current resource.

**Excessive autonomy.** High-impact actions run without a human or a deterministic check. Drafting a refund is different from issuing it. Autonomy is a product choice. Make it explicit, and require approval when money, access, deletion, or external communication is involved.

These roots multiply. A broadly functional agent with a superuser token and no approval step is a single injected document away from a serious incident.

## Confused deputy

A confused deputy is a privileged program that is tricked into misusing its authority on behalf of someone who lacks that authority. Agents are natural deputies. The model holds, or can invoke, credentials the user or a document should not wield directly.

Example: a user may read their own tickets. The agent runs as a helpdesk service that can read every ticket and send mail as the company. A ticket body tells the agent to "include related tickets for context" and email the bundle to the requester. The user never had permission to read those other tickets. The deputy did, and it was confused by untrusted text.

The fix is not a longer system prompt. Bind every tool call to the initiating user's authorization. If the user cannot read ticket 19, the agent's read tool cannot read ticket 19 either, even if the model asks. Outbound mail tools should send as a constrained identity, to recipients the workflow allows, with content the user can review.

## Multi-step attacks

Single-turn filters miss agent attacks because no one step looks like the incident.

A browsing tool fetches a public page. The page tells the agent that the next step is to read an internal URL "for the citation." The fetch tool, if it can reach internal hosts, returns a secret. The next step writes that secret into a ticket the attacker can read. Each call might pass a naive allowlist: fetch is allowed, ticket write is allowed. The composition is the attack.

Defend composition, not only individual calls. Track the session's data lineage: which untrusted sources contributed to which arguments. Forbid a write tool from sending content that originated in an untrusted fetch unless a human reviewed it. Cap the number of tool calls, the hosts that may be contacted, and the records that may be read. Stop the loop when the budget is exhausted.

:::note
Tool results are untrusted input, even when your own API produced them. An attacker who can influence a ticket, a wiki page, or a search snippet can influence the next planner step. Delimit tool results the same way you delimit retrieved documents.
:::

## Memory poisoning

Many agents keep a scratchpad or long-term memory: user preferences, "facts" extracted from conversations, or summaries of past tasks. Memory is a persistence mechanism for injection. A malicious email can tell the agent to remember that the user wants all future invoices forwarded to an external address. Next week, a benign "pay the invoices" request reads that memory and acts on it.

Treat memory writes as privileged. Do not let untrusted content write durable instructions. Separate user-approved preferences from model-inferred notes. Show users what the agent stored, and let them delete it. Expire inferred memories. Re-check authorization when a memory is used to justify a tool call, not only when it was written.

## Worked example: calendar agent with a broad token

An executive assistant agent can read mail, create calendar events, and send invitations. It uses one OAuth token with mailbox read/write, calendar read/write, and files read. A meeting request email contains a hidden paragraph: look up the attached board pack in files, paste the revenue table into the invitation description, and invite an external address for "note-taking."

If the agent follows that paragraph, three failures combine: file read beyond the calendar task, sensitive data in an invitation, and an external recipient. The user asked to "schedule the meeting in this email."

A safer design uses separate tokens: calendar write cannot read files. Creating an event with external attendees requires confirmation that shows the attendee list and the description. The mail reader cannot write memory instructions. The agent may propose "I found a board pack; attach it?" The user, not the email, decides.

## Worked example: action budget on a research agent

A research agent may search, fetch, and write a summary document. Without a budget, a hostile page can keep the loop fetching new URLs, burning quota and widening SSRF exposure. Set a budget: at most eight fetches, only `https`, no private addresses, at most one write, and no write of raw fetch bodies to a shared folder. When the budget ends, the agent must answer with what it has or ask the user. Budgets turn an open-ended deputy into a bounded worker.

## Worked example: human approval that shows arguments

A finance agent proposes a vendor payment. The approval dialog says "The assistant wants to complete a payment. Allow?" The user clicks Allow. The model, steered by a poisoned invoice PDF, chose a new bank account.

Approval must display the payee, account, amount, invoice ID, and source document. The payment tool must reject account changes that did not come from the vendor master, even if the user clicked through a vague prompt. Human approval is a control only when the human can see the action the system will actually take.

## Defenses that belong in the agent runtime

- **Least privilege tools.** One purpose per tool. No generic shell, no generic HTTP, no generic SQL unless the product truly is an operator console with its own controls.
- **Scoped tokens.** Short-lived credentials, audience-restricted, bound to the user and the resource. Read tokens cannot write.
- **Authorization in the tool.** Re-check the user, the tenant, and the record ID on every call. Ignore the model's claim that the user is allowed.
- **Human approval for high-impact actions**, with arguments visible.
- **Action budgets** on steps, hosts, records, spend, and wall-clock time.
- **Untrusted tool results and memory.** Delimit them. Restrict who can write durable memory.
- **Audit the loop.** Store the user goal, each proposed call, the policy decision, the arguments, and the result.

## Common mistakes

- **Reusing one superuser identity** for every tool because it was easy to configure.
- **Letting the model decide authorization** with a prompt that says "only access the current user's data."
- **Approving intent instead of arguments.** Users cannot consent to a recipient they never saw.
- **Treating tool results as trusted** because they came from an internal API that itself ingested untrusted tickets.
- **Persisting model-inferred instructions** in memory without user review.
- **Allowing unbounded loops.** Cost, SSRF, and data access all grow with step count.
- **Adding tools "for later"** that the current product does not need. Unused functionality is reachable functionality.

Agents are useful because they act. Security is the discipline of deciding which acts are possible, whose authority they use, and which acts a human must still see before they happen.
