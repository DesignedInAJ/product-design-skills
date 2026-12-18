# Divergent UX directions

Use for first-pass exploration of an unresolved interaction or an explicit request for alternatives. For a scoped review, retain the current direction unless new evidence calls the approach into question. A user can request “conversation first only”, “try an inversion”, “explore three directions in Narrative only” or “take B to Full”. Honor the scope. Do not require external skills, network access, special models or an ideation service.

## Frame the decision

Set one comparable task with a person, start, success condition and constraints grounded in the brief. Separate observations from hypotheses. Preserve a faithful reference path and approved constraints including consent, eligibility and security. Temporarily set aside proposed screens, conventions and button labels. Develop alternatives independently before comparing. Do not assume the requested feature is the only way to meet the need.

Default to the reference plus up to two meaningful alternatives when the evidence supports exploration. Make one conversation-first. Choose a second method for a different source of uncertainty. For more breadth, draft cheap sequences before building. Do not multiply every candidate by every fidelity. Build the retained directions in the requested modes using shared downstream states where equivalent. If the user requests only one solution, return that scope.

## Conversation first

1. Write the exchange **before** page copy, control types or screen order. Start with the user's actual situation. Have a skilled human guide respond to what the person already knows or has. Include one plausible hesitation, refusal or mistake and a way forward. Do not model recorded user research with invented quotes. Mark the dialogue as illustrative.
2. Derive a short mapping from turns to decisions, required evidence, next state and exact copy. Keep each genuine decision, drop repeated questions and replace unnecessary requests with known information. Separate a response that needs a state change from reassurance that fits inline. Group turns until a decision, wait, meaningful result or recovery justifies a state. A conversation need not produce chat UI.
3. Play through the derived flow without reading the companion dialogue. If it fails, identify which fact or response is missing. Keep the original intent, revise and retest. Write the rationale separately from the page.
4. During a Narrative review, show the exchange alongside the page. For Wireframe or Full only, use it as a drafting method without building a Narrative mode.

## Choose another way to diverge

| Question | Method | Concrete transformation | Risk to test |
| --- | --- | --- | --- |
| What is taken for granted? | Ideonomy inversion | Exchange the order of request and demonstration. Show an explicitly fictional result before collecting anything. | Mistaking an example for personal data |
| Where have we missed a possibility? | Ideonomy dimension crossing | Cross two independent dimensions with two or three values each. Write the consequence in each feasible cell. Explore the most interesting empty cell. | A new combination may be impossible, redundant or inappropriate |
| Is there another way to do the job? | Structural analogy | Borrow a sequence from a different service, e.g. a coat-check receipt for returning to unfinished work. Explain where the analogy breaks. | Re-entry and ownership checks |
| Could a step disappear? | SCAMPER elimination or substitution | Remove a setup choice, infer from a supplied artifact and allow correction. Preserve explicit consent. | Bad inference and cost of correction |
| What if the main assumption fails? | Reverse brainstorming | List ways to make the flow fail or feel untrustworthy, then design a route around one failure. | A safety path that obscures the common case |
| Are all ideas converging too early? | Design Sprint rapid sketches | Draft eight short sequences around one difficult decision, varying actor, timing, object or feedback. Cluster by behavior and keep only distinct paths. | Superficial variety |

For a later exploration, reuse the decision frame but vary an untried dimension or investigate a revealing failure. Record the chosen transformation so it can be repeated. Random selection is optional. Never randomize approved requirements.

## Decide and test

- For each proposal write its assumption, sequence of user actions and system responses, earliest substantive difference, predicted benefit, downside, and observable sign it fails. Give comparable task prompts without revealing the mechanism. Avoid fictional metrics.
- Compare the sequences with names and styling stripped away. Merge duplicates. Color, tone, typography, a different illustration or an identical flow in chat bubbles alone do not qualify. Keep directions that change a decision, information required, who acts, timing of commitment, recovery path or first meaningful outcome.
- Test against the same criteria, including time or actions to meaningful value, comprehension, user effort, reversibility, and risk. Distinguish inspection from user validation. Recommend which to test first and what would change the recommendation.
- Put the direction selector inside Steps only for multiple paths. Use allowlisted direction IDs, independent viewed checks and annotations. Announce restart on switch. Keep device and fidelity. Test direct links, Back, error recovery, alternative paths and jumping to the result. Use one flow model per direction across fidelities. Keep unapproved work separate from production.
- For review files group by direction, screen, device, fidelity and response variant before mapping ink. Treat old files with no direction as the matching original version only. Keep a reviewed decision across iterations. Do not regenerate rejected paths on routine edits.

## Worked example in the bundled study

The study is a fictional product, “Example app”, that lets an event organizer bring in an existing event, either from a public event page or from a ticketing account. All names, dates and links are invented, and every link uses example.com. Replace this content entirely when adapting Example.jsx; never carry its product, copy or data into a real project.

Question for all three paths — can an organizer add an event without signing in and correctly describe what has been shared? Test first with a public link, then without one. The demo uses fixtures in all cases.

Conversation-first draft and derivation

| Illustrative exchange | Design consequence |
| --- | --- |
| Organizer has the event page open. Guide asks for the link attendees receive. | Put the editable link on the first page. Remove the source choice. |
| Organizer asks if sign-in is required. Guide explains the preview. | Put “No sign-in needed” before submission. No extra screen. |
| Organizer cannot find a link. Guide offers ticketing account access. | Branch only when asked. Let Back return to the link. |
| Organizer runs two events with the same name. Guide checks distinguishing details. | Confirm with date and number of places. Preserve a correction path. |

Dimension crossing adapted from Ideonomy

| First evidence shown | Public link | Account access |
| --- | --- | --- |
| After user input | Direct request from the conversation | Existing source and access sequence |
| Before user input | Sample event then link | Sample event then access explanation |

The bottom row shares one opening, so it becomes one direction with two branches. Compare the alternatives below.

| Direction | Likely advantage | Disconfirming observation |
| --- | --- | --- |
| Choose a source | Familiar starting point for an organizer who already sells tickets elsewhere | Organizer believes the first click will grant access |
| Conversation first | Shortest direct path when a link is handy | Organizer leaves to search for a link or misses the alternate route |
| Sample first | Clear payoff before a request for data | Organizer thinks Lantern Walk is their event or misses the next step |

Test the conversation-first path first with organizers who have a link ready. Favor the sample opening if the unresolved question is willingness to share. Neither is proven by a prototype walkthrough.

## Sources and adaptations

- [Ideonomy Plain and Rich by latentwill](https://github.com/latentwill/ideonomy-skill), inspired by [Patrick Gunkel](https://ideonomy.mit.edu/) and Grace Kind. Repository prose licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted here into UX prompts, a two-axis example and failure tests. Both rendering formats share a method.
- [Anthropic Product Brainstorming](https://github.com/anthropics/knowledge-work-plugins/blob/main/product-management/skills/product-brainstorming/SKILL.md) informs substitution, elimination and reversal.
- [Wondelai Design Sprint](https://github.com/wondelai/skills/blob/main/design-sprint/references/tuesday.md) and [Google Crazy 8’s](https://designsprintkit.withgoogle.com/methodology/phase3-sketch/crazy-8s) inform rapid variation before selection.
- [Emil Kowalski Prototype](https://github.com/emilkowalski/skills/blob/main/skills/prototype/SKILL.md) informs the live picker and duplicate test. Here the test focuses on behavior.
