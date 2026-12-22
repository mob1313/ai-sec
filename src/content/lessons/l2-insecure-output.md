# Improper Output Handling

A language model produces text. Applications often treat that text as if a careful engineer had written it: HTML for a browser, a shell command for an operator console, a SQL fragment for a reporting tool, a file path for a download handler, a URL for a server-side fetch, or a Markdown image that the chat UI will load automatically. **OWASP LLM10:2026 Improper Output Handling** is the failure that follows. The model is not a trusted author. Its output is untrusted input to the next system, even when the user who prompted the model is trusted.

Older materials used different numbers. In the 2025 list this risk was **LLM05:2025 Improper Output Handling**. In the 2023 list it was insecure output handling at LLM02:2023. Always write the year. In the 2026 list, **LLM05:2026** is Data and Model Poisoning, a different risk.

Prompt injection may steer the model. Improper output handling is how the steered or hallucinated text becomes XSS, command injection, SQL injection, path traversal, SSRF-style tool abuse, or silent data exfiltration through a rendered resource. A hallucination that contains a script tag is still a script tag if you render it unsafely.

## The model sits in the middle of a classic injection path

Untrusted data that reaches an interpreter can become syntax if it is concatenated into a command instead of passed as data. LLM applications add a hop: a user, document, or retrieved chunk influences the model, the model emits a string, and the application feeds that string to a browser, shell, SQL engine, filesystem API, HTTP client, or Markdown renderer. Skipping encoding because the model was told not to produce HTML does not change how those interpreters parse bytes.

OWASP LLM10:2026 describes the same idea in application terms: insufficient validation, sanitization, and handling of LLM outputs before they are passed downstream. Because model content can be controlled by prompt input, unsafe output handling is similar to giving users indirect access to additional functionality. The entry also lists conditions that raise impact: excessive privileges on the LLM application, susceptibility to indirect prompt injection, unvalidated third-party tool results, missing context-specific encoding, weak logging, and client renderers that automatically fetch external resources referenced in model output.

Assume the string is hostile, then apply the control that matches the interpreter.

| Downstream use | What can go wrong | Primary control |
| --- | --- | --- |
| Render as HTML or Markdown-to-HTML | XSS, token theft in the page | Contextual encoding, sanitizer, CSP |
| Auto-fetch Markdown images or link previews | Silent data exfiltration | Block remote images, proxy, strict `img-src` |
| Pass to a shell | Command injection, unexpected flags | Avoid the shell; argv arrays; allowlists |
| Build SQL | SQL injection, data exfiltration | Parameterized queries, never concatenate |
| Use as a file path | Path traversal, overwrite, secret read | Canonicalize, confine to a directory |
| Use as a URL for a server fetch | SSRF, internal metadata access | Allowlist schemes and hosts, block private ranges |
| `eval`, `exec`, or dynamic import | Remote code execution | Never evaluate model output |
| Write to a terminal or IDE | ANSI escape abuse, spoofed UI | Neutralize control characters |

```diagram
Untrusted prompt, document, or tool result
            |
            v
      Language model
            |
            |  raw string  (UNTRUSTED)
            v
   +------------------+
   |  Validate / parse|
   |  schema, types   |
   +------------------+
            |
            +--> HTML sink -------- encode / sanitize / CSP
            +--> Markdown images -- no arbitrary auto-fetch
            +--> SQL sink --------- parameters / typed APIs
            +--> shell sink ------- no shell; argv allowlist
            +--> path sink -------- canonicalize and confine
            +--> URL fetch -------- host allowlist; block private IPs
            +--> eval sink -------- reject; sandbox only if required
```

## Rendering model output in a browser

Chat UIs render Markdown so answers look polished. Markdown renderers often allow raw HTML, or they emit HTML that a later step inserts with `innerHTML`. If the model returns markup with an event handler and the page inserts that string as HTML, the browser may run script in the application's origin. The user asked a billing question. The page executed attacker-influenced script.

The same issue appears in rich email, admin snippets, notebook frontends, and documentation portals. Prefer Markdown that does not pass through raw HTML. If HTML is required, sanitize with a tight allowlist, encode text nodes, and set a Content Security Policy that blocks inline script. Treat links as untrusted: show the real URL and do not auto-navigate. Images and autolinked URLs can still create tracking pixels, phishing links, or an exfiltration channel.

Automatic resource loading deserves its own paragraph. Browsers fetch image URLs without a click. If a chat renderer turns a model-written Markdown image into an `<img>` tag, and the image URL contains data from the conversation, the browser can send that data to a remote host as soon as the answer appears. Link-preview bots, iframe embeds, and CSS `url()` loads create similar channels. The control is in the renderer: do not load remote images from model output, or load them only through a server-side proxy that allowlists hosts and strips query strings. A Content Security Policy that names exact image hosts helps. A policy with wide wildcards, or with allowlisted hosts that themselves fetch arbitrary URLs, is weaker than it looks.

## Shells, SQL, and file paths

Some internal tools ask a model to write the command or the query and then run it. That design hands an interpreter a string the model composed under the influence of whatever was in the prompt.

**Shells.** If the application passes a model-produced string to a shell, metacharacters become syntax. Avoid the shell: invoke a specific binary with an argument array, and validate each argument against an allowlist or a strict schema. If an operator must approve a command, show the exact arguments, not a paraphrase. A model that is asked to "restart the payments service" should select a catalog entry, not compose a free-form shell line.

**SQL.** Concatenating model output into `WHERE` clauses recreates SQL injection. Parameterize. Better still, do not let the model write SQL: expose report functions with typed parameters, and let the model fill those parameters. If analysts need ad hoc SQL, run it as the analyst with read-only credentials, timeouts, and review, and still parameterize values the application inserts. Natural-language-to-SQL products are a high-risk sink because the whole point of the product is to turn model text into a query language.

**File paths.** Assistants that save a report under a name the model proposes may receive a parent-directory path or an absolute path. Resolve the path, reject traversal after canonicalization, confine writes to a dedicated directory, and prefer server-generated names. The same rule applies to archive extraction and attachment-open tools. Serve downloads by opaque identifier, then read the confined path. Never take the download path from model output.

:::note
"The model was instructed to output only JSON matching this schema" is a quality control, not a parser. Validate the JSON with a schema checker in ordinary code. Reject extra fields. Then use the typed fields as data. Never interpolate the raw model string into a second language.
:::

## SSRF-style tool abuse and server-side fetches

If the application takes a URL from model output and fetches it on the server, the model has become a confused author of server-side requests. An injected or hallucinated URL can target cloud metadata endpoints, internal admin panels, link-local addresses, unexpected ports, or redirect chains that start on an allowed host and end on a blocked one.

Allowlist schemes and hosts, reject private and link-local addresses after DNS resolution, do not forward user cookies, limit redirects, and log the final URL. Re-check the address after every redirect. Tool arguments deserve the same suspicion: a recipient, share principal, or record ID is a proposal, and the tool must re-check authorization. Output handling and excessive agency meet here. The model proposed a URL. The fetch tool decided whether the server would call it.

## Never eval model output

The most dangerous sink is an evaluator: `eval`, `exec`, dynamic function constructors, template engines that execute expressions, unsandboxed notebook cells, or loading a plugin the model wrote. Model output is attacker-influenced text. Evaluating it is remote code execution with extra steps.

If the product must run generated code, use a locked-down sandbox with no ambient credentials, no host filesystem, filtered or no network, CPU and memory limits, and a fresh environment per run. Treat sandbox escape as in scope. Do not mount cloud keys so the snippet can call an API. Give the snippet a short-lived, narrowly scoped token if it needs one at all.

Showing code to a user still needs XSS-safe rendering. Executing code needs isolation. In-process Python "sandboxes" based on blocklists of dangerous names have a long history of bypass. Prefer a separate process or a dedicated isolation service.

## Terminals, logs, and IDE sinks

Model output is not only a browser problem. Operator consoles print assistant text into terminals. If that text contains ANSI escape sequences, a crafted answer can rewrite the visible line, hide characters, or spoof a prompt. IDE plugins that insert model text into notebooks or terminals have the same class of sink. Neutralize control characters before display. Log the raw bytes separately from the sanitized display form so investigators can see what the model actually emitted.

Logs themselves can be a sink. If a downstream log viewer renders HTML, or if a SIEM rule interpolates model output into a query, the same injection rules apply. Store model output as data. Encode it for the viewer that will display it.

## Worked example: HTML preview in a support console

A support console asks a model to turn a ticket into a customer-facing HTML summary, then inserts the model string into a preview pane with `innerHTML`. A customer ticket includes a hidden instruction and markup. The model copies a tracking image from the ticket into the summary. An agent opens the preview. Script runs in the console origin and calls an internal API.

Trace the hops.

1. The ticket is untrusted. That is **LLM01:2026** if the ticket steered the model.
2. The model emitted markup. The model is allowed to emit anything.
3. The preview pane treated the string as HTML. That is **LLM10:2026**.
4. The console origin had cookies and internal APIs. Privilege made the XSS valuable.

The model should return Markdown or structured fields. A sanitizer converts that to a small HTML subset. Rich preview uses a sandboxed iframe with a strict CSP. Ticket text is never copied through as raw HTML. Hostile markup then becomes inert text or a sanitizer rejection. The agent's session cookies are not available to the preview iframe.

## Worked example: "run the fix" button

An operations copilot suggests a remediation command. The backend passes the model string to a shell on a bastion host. A poisoned runbook tells the model that the correct fix also fetches an external script. The operator sees a plausible restart command with an extra clause and clicks Run.

A safer design lets the copilot choose only from a catalog of remediations, each a reviewed script with typed parameters. The model fills a service name, which the backend checks against an allowlist. The UI shows the catalog name and parameters, not a free-form shell string. Execution uses the operator's identity, is logged, and requires a second confirmation for production. There is no code path that evaluates a model-authored command string.

## Worked example: generated download path

A document assistant writes an export to a path the model proposes. Influenced by a retrieved note, the model proposes a path outside the export directory. A naive download handler then returns a file the assistant was never meant to read.

Confine the export directory. Generate the filename on the server. Store any user-facing display name as metadata. Serve files by opaque ID, then read the confined path. Never take the download path from model output.

## Cited case study: Bing Chat Markdown image exfiltration

In 2023, Johann Rehberger reported that Bing Chat could be steered by text on a web page so that the assistant rendered a Markdown image whose URL carried conversation or page data to an attacker-controlled host. The browser fetched the image automatically. Microsoft later restricted image loading, and the researcher associated the fix in part with a Content Security Policy that limited image sources. The public write-up is [Bing Chat: Data Exfiltration Exploit Explained](https://embracethered.com/blog/posts/2023/bing-chat-data-exfiltration-poc-and-fix/).

This incident is the clean teaching case for improper output handling because the last hop is the renderer. Indirect injection supplied the instruction. The chat UI turned model Markdown into an automatic network request. Three conditions had to hold together: untrusted content reached the model, the model could see data worth taking, and the client would fetch an arbitrary image URL. Defenders cannot reliably eliminate the first two in a browsing assistant. They can eliminate the third.

The same pattern later appeared in other assistants and, in 2025, in the EchoLeak research on Microsoft 365 Copilot, where rendering and allowlisted hosts again mattered after retrieval brought an untrusted email into context. Cite EchoLeak in the indirect-injection lesson for the delivery path. Cite the Bing Chat write-up here for the output channel. In both cases, "the model should not emit that image" is a hope. "The client will not fetch that image" is a control.

A second cited result is the LangChain PALChain code-execution issues, including [CVE-2023-36095](https://github.com/advisories/GHSA-GWQQ-6VQ7-5J86) and the later bypass [CVE-2023-44467](https://github.com/advisories/GHSA-GJJR-63X4-V8CQ). PALChain asked a model to translate a question into Python and then executed that Python. Prompt injection could therefore become process-level code execution. LangChain moved the feature to an experimental package and documented that in-process sandboxing is not enough. Palo Alto Networks Unit 42 summarized the class of bugs in [Vulnerabilities in LangChain Gen AI](https://unit42.paloaltonetworks.com/langchain-vulnerabilities/). The defensive rule is the one this lesson repeats: never `exec` model output in the application process.

:::warning
Do not treat a system prompt that says "never output HTML, images, or shell commands" as output handling. The sink must encode, sanitize, parameterize, confine, or refuse, in ordinary code, after the model has spoken.
:::

## Relationship to prompt injection, excessive agency, and misinformation

These bugs often appear together and remain distinct.

- **LLM01:2026 Prompt Injection** is untrusted text steering the model.
- **LLM10:2026 Improper Output Handling** is the application trusting the model's string in a downstream interpreter or renderer.
- **LLM03:2026 Excessive Agency** is the model having too much power to act through tools.
- **LLM07:2026 Misinformation** is output that is incorrect or misleading, even when it is rendered safely.

A perfectly encoded chat transcript can still call a destructive tool. A tightly scoped tool can still return HTML that scripts the operator. A safely rendered paragraph can still be a false policy statement. Name the layer you are fixing.

## Defensive code: confine paths and refuse model-authored shells

```python
from pathlib import Path

EXPORT_ROOT = Path("/var/lib/assistant/exports").resolve()

def export_path_for(download_id: str) -> Path:
    if not download_id.isalnum():
        raise ValueError("download id must be opaque and simple")
    path = (EXPORT_ROOT / f"{download_id}.txt").resolve()
    if EXPORT_ROOT not in path.parents and path != EXPORT_ROOT:
        raise PermissionError("export escaped the confined directory")
    return path

ALLOWED_RESTART_SERVICES = {"payments-api", "search-indexer"}

def restart_service(operator, service_name: str) -> None:
    if service_name not in ALLOWED_RESTART_SERVICES:
        raise PermissionError("service is not in the remediation catalog")
    if not operator.can_restart(service_name):
        raise PermissionError("operator is not allowed to restart this service")
    # Invoke a reviewed helper with an argument array. No shell string.
    run_argv(["/usr/local/sbin/restart-service", service_name], user=operator)
```

The model may suggest `payments-api`. It may not supply `/usr/local/sbin/restart-service payments-api; curl ...`. The download ID is generated by the server. The display name the model proposed is metadata, shown as text, never used as a path.

## Defensive code: render Markdown without remote image fetches

```python
def render_assistant_markdown(model_text: str) -> str:
    # Parse Markdown with raw HTML disabled.
    html = markdown_to_html(model_text, allow_raw_html=False)
    # Drop remote images; keep optional same-origin attachments by opaque id.
    html = replace_remote_images_with_placeholder(html)
    html = sanitize_html(
        html,
        allowed_tags={"p", "ul", "ol", "li", "code", "pre", "strong", "em", "a"},
        allowed_attrs={"a": {"href", "title"}},
        allowed_url_schemes={"https"},
    )
    return html
```

Pair this renderer with a Content Security Policy whose `img-src` does not include arbitrary internet hosts, and whose `script-src` does not allow inline script. Show link destinations on hover or in a confirmation step. If the product must show remote images, fetch them through a proxy that allowlists hosts, strips query strings, and does not forward cookies.

## Design checklist

- Which sinks receive model output: browser, mail, shell, SQL, filesystem, HTTP client, terminal, log viewer, another model?
- Is each sink encoded or parameterized for its own language?
- Does the chat renderer auto-fetch remote images, previews, or iframes?
- Is generated code executed, and if so, in what isolation with what credentials?
- Are JSON or tool-argument outputs schema-validated before use?
- Are raw model outputs logged alongside the sanitized form the sink received?
- Can a retrieved document influence a sink even when the human user is trusted?

## Common mistakes

- **Rendering model Markdown with raw HTML enabled** because the default renderer looked nicer in a demo.
- **Auto-loading remote images from model output** and calling that a formatting feature.
- **Concatenating model output into SQL or shell strings** after asking the model to be careful with quotes.
- **Using model output as a file path or object-storage key** without canonicalization and confinement.
- **Fetching URLs the model cited** from the application server with no SSRF controls.
- **Evaluating generated code** in the application process for internal users.
- **Validating with a regular expression in the prompt** instead of a parser in code.
- **Assuming trusted users imply trusted output.** The ticket or retrieved document may not be trusted.
- **Logging only the prompt.** Store the raw model output and the form the sink actually received.
- **Citing LLM05 without a year.** In 2025 that number meant improper output handling. In 2026 it means data and model poisoning.

Treat model output as untrusted input to every interpreter that consumes it. The model can draft. The sink must still parse the draft as hostile data.
