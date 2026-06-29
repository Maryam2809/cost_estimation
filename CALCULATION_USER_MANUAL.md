# Cost Calculator User Manual and Calculation Walkthrough

## What this app does

This app estimates the cost of a software project. It does not simply ask for a budget number. It builds the estimate in a project-management order:

1. Understand the project scenario.
2. Break the project into Function Point Analysis components.
3. Convert function points into approximate code size.
4. Convert size into effort.
5. Convert effort into cost.
6. Add contingency.
7. Show an optimistic, most-likely and pessimistic range.
8. Compare two estimation methods.

## How to use it

### 1. Open the calculator

Open the app and select **Start estimate**.

### 2. Enter the project scenario

In the first text box, describe the project in normal language. Include:

- What the system is for.
- Who will use it.
- What data it stores.
- What users can create, update, search, view or report on.
- Any payment systems, inventory systems, APIs or other integrations.

### 3. Choose how to create the FPA breakdown

There are two routes:

- **AI generate using LLM**: the app creates a first-draft Function Point Analysis table from the scenario. This must still be reviewed by a human.
- **Put in the FPA yourself**: the app opens an empty editable FPA table.

Both routes lead to the same calculation engine. The AI route only helps produce the starting breakdown; it does not replace the estimation method.

### 4. Review the Function Point Analysis table

Each row is one piece of project scope. Choose a type:

- **ILF, Internal Logical File**: data the system stores and owns.
- **EIF, External Interface File**: data owned by another system but used here.
- **EI, External Input**: a user action that creates or changes data.
- **EO, External Output**: processed output such as reports or summaries.
- **EQ, External Inquiry**: a simple lookup, search or status view.

For each row, choose complexity:

- Low
- Average
- High

Then enter the count.

### 5. Optional GSC adjustment

The 14 General System Characteristics can be switched on if you want to adjust the size for wider system complexity, such as performance, transaction rate, distributed processing or ease of change.

### 6. Choose effort assumptions

Select:

- Implementation language, which sets the approximate lines of code per function point.
- Main method: COCOMO Basic or simple FP-hours multiplier.
- Hours per person-month.
- Hours per function point for the simple method.

### 7. Enter cost and risk assumptions

Enter:

- Loaded hourly rate.
- Contingency percentage.
- Optimistic percentage.
- Pessimistic percentage.
- Assumptions and risks.

### 8. Review the comparison

The final screen compares:

- COCOMO Basic
- Simple FP-hours multiplier

This is useful for explaining why one estimation method may produce a different cost from another.

## Calculations in order

### Step 1: Function Point weight per component

Each FPA row gets a weight from its type and complexity.

| Type | Low | Average | High |
|---|---:|---:|---:|
| EI | 3 | 4 | 6 |
| EO | 4 | 5 | 7 |
| EQ | 3 | 4 | 6 |
| ILF | 7 | 10 | 15 |
| EIF | 5 | 7 | 10 |

Formula:

```text
component FP = count x weight
```

### Step 2: Unadjusted Function Points

All component function points are added together.

```text
UFP = sum of all component FP values
```

### Step 3: Optional General System Characteristics

If GSC is switched on, the app adds the 14 ratings.

```text
TDI = sum of 14 GSC ratings
VAF = 0.65 + (0.01 x TDI)
AFP = UFP x VAF
```

If GSC is switched off:

```text
VAF = 1
AFP = UFP
```

### Step 4: Function Points to KLOC

The app converts adjusted function points into approximate thousands of lines of code.

```text
KLOC = (AFP x LOC per FP) / 1000
```

### Step 5A: COCOMO Basic effort

If using COCOMO Basic:

```text
effort person-months = a x KLOC^b
schedule months = 2.5 x effort^c
effort hours = effort person-months x hours per person-month
```

COCOMO coefficients:

| Mode | a | b | c |
|---|---:|---:|---:|
| Organic | 2.4 | 1.05 | 0.38 |
| Semi-detached | 3.0 | 1.12 | 0.35 |
| Embedded | 3.6 | 1.20 | 0.32 |

### Step 5B: Simple FP-hours effort

If using the simple method:

```text
effort hours = AFP x hours per FP
effort person-months = effort hours / hours per person-month
```

### Step 6: Base cost

```text
base cost = effort hours x loaded hourly rate
```

### Step 7: Cost with contingency

```text
final cost = base cost x (1 + contingency percentage / 100)
```

### Step 8: Three-point PERT range

The final cost is treated as the most-likely value.

```text
O = final cost x (1 + optimistic percentage / 100)
M = final cost
P = final cost x (1 + pessimistic percentage / 100)
expected = (O + 4M + P) / 6
standard deviation = (P - O) / 6
```

## What the live panel means

- **UFP**: size before project-wide adjustment.
- **AFP**: size after optional GSC adjustment.
- **KLOC**: approximate thousands of lines of code.
- **Effort**: estimated labour hours.
- **Schedule**: COCOMO delivery duration in months.
- **Base cost**: labour cost before contingency.
- **With contingency**: most-likely project cost after contingency.
- **PERT range**: optimistic to pessimistic cost range.

## Important note

The calculator is an estimation support tool. The user must still review assumptions, risks and the FPA breakdown. The most important project-management lesson is that the estimate should be transparent, reviewable and updated when scope changes.
