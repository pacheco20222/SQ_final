# Section I — AI Usage Declaration (Draft for `Project_Document.pdf`)

> **Instructions for Merge (Partner A + Partner B):**
> - Partner A (`Jose Ricardo Pacheco Chanico`) should verify and fill his exact percentages/validation notes on the **Jest tests** and **Postman collection** rows so they reflect his actual sessions in `docs/AI_USAGE_LOG.md`.
> - Keep the weighted overall AI usage honestly **≤ 40%** as required by Brief Section 10.
> - Include both team members' signatures/names and submission date at the bottom.

## AI Usage Declaration Table (Brief Section 10)

| Deliverable / section | AI tool | How it was used | Estimated % AI | How you validated it |
| --- | --- | --- | --- | --- |
| **Test strategy & plans** | Claude Code / Gemini coding assistant | Brainstormed candidate boundary values (`Contact.name` 0/255/256 chars), login decision-table combinations, risk phrasing, and Excel `Summary` formula structure. | **25%** | Both partners selected the in-scope HelioFi modules, verified model constraints (`models.py` & `serializers/crm.py`), reviewed every test case row in `Test_Plans.xlsx`, and mapped each top-5 risk to concrete case IDs. |
| **Jest tests** | Claude Code | Partner A designed the unit level: chose the three HelioFi modules, the techniques (EP, BVA, decision table, state transition) and every boundary in the 26 accepted cases. Claude Code assisted with coding from that design: porting the modules, fixtures, test bodies and Jest config. | **65%** | Partner A reviewed and accepted each case before coding, ran smoke, regression and coverage locally (91.66% statements), and walked through every test file to explain it. |
| **Postman collection** | Claude Code | Partner A designed the API level: asset and role scope, POISED areas, the CSV boundaries and the bug → fix → retest approach. Claude Code assisted with coding the collection scripts, the Newman setup and the backend validation fix. | **65%** | Partner A approved every case and the fix strategy, re-ran Newman before and after the fix, checked reports for secrets, and ran the collection in the Postman app. |
| **Cypress tests** | Gemini / Antigravity assistant | Generated initial Page Object scaffolding (`LoginPage`, `NavBar`, `ClientsPage`), Cypress 16 `cy.env()` session command wrapper, and `cy.intercept` stub structure. | **35%** | Partner B inspected live DOM elements via DevTools, added `data-test` selectors on branch `ordinario`, adapted assertions to real Spanish i18n strings, and executed `cy:smoke` (5/5) and `cy:regression` (13/13) headlessly against the live backend. |
| **Exploratory testing** | Gemini / Antigravity assistant | Formatted Hendrickson charter templates (`CH-01`..`CH-03`) and tidy markdown tables for session notes and bug reports. | **20%** | Humans executed live browser sessions across Console, Network, Application cookies, Responsive viewports (`375×812`, `768×1024`), and Accessibility tree, capturing genuine screenshots and feeding `BUG-01` back into `UI-RG-13`. |
| **Document / slides** | Claude Code & Gemini | Drafted section outlines, grammar/style review, and formatted the 10-slide ≥ 20 pt Beamer/PDF deck layout. | **35%** | Both partners rewrote `Project_Document.pdf` prose in their own words, verified every number/screenshot against real execution outputs, and rehearsed the 10-minute presentation and Q&A. |
| **Overall estimated AI use (max 40%)** | Claude Code & Gemini | Weighted by the rubric's own point values: the oral presentation (30%) and the final document prose are done by the team; AI assisted most with the coding of the automated levels. | **40%** *(≤ 40% limit)* | Every suite re-run end to end by the team; both partners walked through each other's code so each can explain every file. |

**How 40% was estimated:** each row's % weighted by its rubric points (strategy+plans 20, Jest 10, Postman 10, Cypress 10, exploratory 10, evidence 5, delivery 5, oral presentation 30 at ~20% because of the AI demo tooling) gives ~33%; we declare 40% as a conservative upper bound.

---

## Mandatory Signed Statement

We, **Jose Ricardo Pacheco Chanico** and **Patrick Rafael Ortiz Meron** (Team 14, Software Quality — Group 1, Period 202660), declare that the table above accurately reflects our use of generative AI tools in this project. No test results, coverage figures, execution screenshots, or defects were fabricated. Every automated test case, Page Object, Postman script, Jest unit test, and exploratory finding was reviewed, executed against the live HelioFi System Under Test, and validated by us, and both team members understand and can explain every part of the delivered project.

- **Partner A:** Jose Ricardo Pacheco Chanico — *Date:* November 30, 2026
- **Partner B:** Patrick Rafael Ortiz Meron — *Date:* November 30, 2026
