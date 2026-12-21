# Improper Output Handling

A language model produces text. Applications often treat that text as if a careful engineer had written it: HTML for a browser, a shell command for an operator console, a SQL fragment for a reporting tool, a file path for a download handler, a URL for a server-side fetch. OWASP LLM05:2025 Improper Output Handling is the failure that follows. The model is not a trusted author. Its output is untrusted input to the next system, even when the user who prompted the model is trusted.

Prompt injection may steer the model. Improper output handling is how the steered text becomes XSS, command injection, SQL injection, path traversal, or SSRF-style tool abuse. A hallucination that contains a script tag is still a script tag if you render it unsafely.

## The model sits in the middle of a classic injection path

Untrusted data that reaches an interpreter can become syntax if it is concatenated into a command instead of passed as data. LLM applications add a hop: a user, document, or retrieved chunk influences the model, the model emits a string, and the application feeds that string to a browser, shell, SQL engine, filesystem API, or HTTP client. Skipping encoding because the model was told not to produce HTML does not change how those interpreters parse bytes.

Assume the string is hostile, then apply the control that matches the interpreter.

| Downstream use | What can go wrong | Primary control |
| --- | --- | --- |
| Render as HTML or Markdown-to-HTML | XSS, token theft in the page | Contextual encoding, sanitizer, CSP |
| Pass to a shell | Command injection, unexpected flags | Avoid the shell; argv arrays; allowlists |
| Build SQL | SQL injection, data exfiltration | Parameterized queries, never concatenate |
| Use as a file path | Path traversal, overwrite, secret read | Canonicalize, confine to a directory |
| Use as a URL for a server fetch | SSRF, internal metadata access | Allowlist schemes and hosts, block private ranges |
| `eval` or dynamic import | Remote code execution | Never evaluate model output |

## Rendering model output in a browser

Chat UIs render Markdown so answers look polished. Markdown renderers often allow raw HTML, or they emit HTML that a later step inserts with `innerHTML`. If the model returns markup with an event handler and the page inserts that string as HTML, the browser may run script in the application's origin. The user asked a billing question. The page executed attacker-controlled script.

The same issue appears in rich email, admin snippets, notebook frontends, and documentation portals. Prefer Markdown that does not pass through raw HTML. If HTML is required, sanitize with a tight allowlist, encode text nodes, and set a Content Security Policy that blocks inline script. Treat links as untrusted: show the real URL and do not auto-navigate. Images and autolinked URLs can still create tracking pixels or phishing links.

## Shells, SQL, and file paths

Some internal tools ask a model to write the command or the query and then run it. That design hands an interpreter a string the model composed under the influence of whatever was in the prompt.

**Shells.** If the application passes a model-produced string to a shell, metacharacters become syntax. Avoid the shell: invoke a specific binary with an argument array, and validate each argument against an allowlist or a strict schema. If an operator must approve a command, show the exact arguments, not a paraphrase.

**SQL.** Concatenating model output into `WHERE` clauses recreates SQL injection. Parameterize. Better still, do not let the model write SQL: expose report functions with typed parameters, and let the model fill those parameters. If analysts need ad hoc SQL, run it as the analyst with read-only credentials, timeouts, and review, and still parameterize values the application inserts.

**File paths.** Assistants that save a report under a name the model proposes may receive a parent-directory path or an absolute path. Resolve the path, reject traversal after canonicalization, confine writes to a dedicated directory, and prefer server-generated names. The same rule applies to archive extraction and attachment-open tools.

:::note
"The model was instructed to output only JSON matching this schema" is a quality control, not a parser. Validate the JSON with a schema checker in ordinary code. Reject extra fields. Then use the typed fields as data. Never interpolate the raw model string into a second language.
:::

## SSRF-style tool abuse

If the application takes a URL from model output and fetches it on the server, the model has become a confused author of server-side requests. An injected or hallucinated URL can target cloud metadata endpoints, internal admin panels, link-local addresses, unexpected ports, or redirect chains that start on an allowed host and end on a blocked one.

Allowlist schemes and hosts, reject private and link-local addresses after DNS resolution, do not forward user cookies, limit redirects, and log the final URL. Tool arguments deserve the same suspicion: a recipient, share principal, or record ID is a proposal, and the tool must re-check authorization.

## Never eval model output

The most dangerous sink is an evaluator: `eval`, `exec`, dynamic function constructors, template engines that execute expressions, unsandboxed notebook cells, or loading a plugin the model wrote. Model output is attacker-influenced text. Evaluating it is remote code execution with extra steps.

If the product must run generated code, use a locked-down sandbox with no ambient credentials, no host filesystem, filtered or no network, CPU and memory limits, and a fresh environment per run. Treat sandbox escape as in scope. Do not mount cloud keys so the snippet can call an API. Give the snippet a short-lived, narrowly scoped token if it needs one at all.

Showing code to a user still needs XSS-safe rendering. Executing code needs isolation.

## Worked example: HTML preview in a support console

A support console asks a model to turn a ticket into a customer-facing HTML summary, then inserts the model string into a preview pane with `innerHTML`. A customer ticket includes a hidden instruction and markup. The model copies a tracking image from the ticket into the summary. An agent opens the preview. Script runs in the console origin and calls an internal API.

The model should return Markdown or structured fields. A sanitizer converts that to a small HTML subset. Rich preview uses a sandboxed iframe with a strict CSP. Ticket text is never copied through as raw HTML. Hostile markup then becomes inert text or a sanitizer rejection.

## Worked example: "run the fix" button

An operations copilot suggests a remediation command. The backend passes the model string to a shell on a bastion host. A poisoned runbook tells the model that the correct fix also fetches an external script. The operator sees a plausible restart command with an extra clause and clicks Run.

A safer design lets the copilot choose only from a catalog of remediations, each a reviewed script with typed parameters. The model fills a service name, which the backend checks against an allowlist. The UI shows the catalog name and parameters, not a free-form shell string. Execution uses the operator's identity, is logged, and requires a second confirmation for production. There is no code path that evaluates a model-authored command string.

## Worked example: generated download path

A document assistant writes an export to a path the model proposes. Influenced by a retrieved note, the model proposes a path outside the export directory. A naive download handler then returns a file the assistant was never meant to read.

Confine the export directory. Generate the filename on the server. Store any user-facing display name as metadata. Serve files by opaque ID, then read the confined path. Never take the download path from model output.

```diagram
Untrusted prompt / document
            |
            v
      Language model
            |
            |  raw string  (UNTRUSTED)
            v
   +------------------+
   |  Validate/parse  |
   |  schema, types   |
   +------------------+
            |
            +--> HTML sink ---- encode / sanitize / CSP
            +--> SQL sink ----- parameters / typed APIs
            +--> shell sink --- no shell; argv allowlist
            +--> path sink ---- canonicalize and confine
            +--> URL fetch ---- host allowlist; block private IPs
            +--> eval sink ---- reject; sandbox only if required
```

## Relationship to prompt injection and excessive agency

These bugs often appear together and remain distinct. Prompt injection (LLM01) is untrusted text steering the model. Improper output handling (LLM05) is the application trusting the model's string in a downstream interpreter. Excessive agency (LLM06) is the model having too much power to act. A perfectly encoded chat transcript can still call a destructive tool. A tightly scoped tool can still return HTML that scripts the operator.

## Common mistakes

- **Rendering model Markdown with raw HTML enabled** because the default renderer looked nicer in a demo.
- **Concatenating model output into SQL or shell strings** after asking the model to be careful with quotes.
- **Using model output as a file path or object-storage key** without canonicalization and confinement.
- **Fetching URLs the model cited** from the application server with no SSRF controls.
- **Evaluating generated code** in the application process for internal users.
- **Validating with a regular expression in the prompt** instead of a parser in code.
- **Assuming trusted users imply trusted output.** The ticket or retrieved document may not be trusted.
- **Logging only the prompt.** Store the raw model output and the form the sink actually received.

Treat model output as untrusted input to every interpreter that consumes it.
