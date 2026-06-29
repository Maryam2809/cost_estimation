# Top-Marks Plan for the IOT591U Cost Estimation Prototype

## What the project must prove

The assessment is a 10-minute reflective development showcase plus 5 minutes of Q&A. The prototype does not need to be technically complex for its own sake; it needs to demonstrate accurate understanding and application of project management concepts, especially K15, S5, S6, B4, and B5.

The highest band requires exceptional understanding, accurate calculations/processes, and clear justification. For this cost-estimation option, the app should therefore make the method visible: scope, sizing, effort, cost, contingency, and uncertainty should be traceable from input to output.

## Course concepts the app should evidence

1. Scope and deliverables
   - Start with a project description and use cases.
   - Convert scope into Function Point Analysis components.
   - Keep the component list editable so scope changes re-price the estimate.

2. Function Point Analysis
   - Use the five FPA component types: EI, EO, EQ, ILF, EIF.
   - Show low, average, and high complexity.
   - Calculate UFP and optionally adjust with the 14 General System Characteristics.

3. Estimation method comparison
   - Use COCOMO Basic as the non-linear parametric estimate.
   - Use a simple FP-hours multiplier as a comparison method.
   - Explain why different methods diverge and why that matters.

4. Cost, time, and risk
   - Convert effort into cost using loaded hourly rate.
   - Require explicit contingency.
   - Use optimistic, most-likely, and pessimistic PERT range.
   - Show schedule months for COCOMO so time-resource constraints are visible.

5. QuickShop case-study lessons
   - Avoid single-point estimates by showing a range.
   - Avoid hidden assumptions by keeping a risk register.
   - Avoid ignored integration risk by recording external interfaces and assumptions.
   - Avoid unmanaged scope creep by making every scope change affect the cost.

## Prototype story for the presentation

1. Start from the homepage and explain that the tool follows Green's estimation process: scope to size to effort to cost to uncertainty.
2. Paste a short e-commerce project scenario into the welcome screen.
3. Use the AI route or manual route to create the FPA table, then identify:
   - ILFs: data the system owns and maintains.
   - EIFs: external systems or referenced data.
   - EIs/EOs/EQs: user inputs, reports, searches and status views.
4. Turn on GSCs briefly to show how project-wide complexity can adjust AFP.
5. Move to effort and compare COCOMO with the simple multiplier.
6. Move to cost/risk and point to contingency, optimistic/pessimistic bounds, and assumptions.
7. Finish on Compare and explain why the COCOMO estimate is higher than the simple estimate.

## Development-process evidence to capture

Keep screenshots or short notes showing:

- The initial plan and why the group chose cost estimation.
- The decision to use FPA, COCOMO, contingency, and PERT.
- A bug or design issue discovered during testing and how it was fixed.
- Peer or tutor feedback and the specific change made in response.
- Role allocation: who owned research, engine calculations, UI, testing, and presentation.

## Reflection points for high marks

- Do not only describe what happened; evaluate why the approach worked.
- Mention any disagreement or uncertainty, then explain how the team resolved it.
- Tie technical decisions back to project management outcomes.
- Be honest about simplifications: direct complexity selection, Basic COCOMO, no database, and no production AI proxy yet.
- Explain that these are scoped choices for a sprint prototype, not conceptual gaps.

## Remaining stretch improvements

- Connect the AI-assisted breakdown endpoint to a production LLM provider and keep the mandatory human review step.
- Add print/export styling for the Compare page.
- Add a small WBS or milestone view for schedule explanation.
- Add field-level validation messages in the wizard, mirroring the API validation.
- Capture a final screenshot set for the slide deck.
