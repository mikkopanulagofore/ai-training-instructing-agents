---
name: typescript-review
description: Use when reviewing, auditing, or critiquing TypeScript code (.ts/.tsx) for type safety, idiomatic TypeScript, or code quality, or when asked for a review based on Effective TypeScript guidelines.
---

# TypeScript Review (Effective TypeScript)

## Overview

Review TypeScript against the guidelines of Dan Vanderkam's *Effective TypeScript*. Every finding names the guideline it breaks, points to `file:line`, and proposes a concrete fix. Core principle: **types should model the domain so precisely that invalid states cannot be expressed, and the type checker should be trusted, not overridden.**

Item names below paraphrase the book's item titles. Cite the guideline by name, not by item number.

## Process

1. **Get ground truth first.** Read `tsconfig.json` and any lint config. If `node_modules` exists, run `npx tsc --noEmit` and the project's lint script, and report what they output. If `node_modules` is missing, do not install anything. Instead, compare the code against the configured rules by hand, and mark each of those claims "(not verified: tools not run)".
2. **Read every in-scope `.ts`/`.tsx` file in full**, including the tests, because the tests show the public API that callers depend on.
   - **Scope:** the Findings table covers the files the user asked about, plus `tsconfig.json`/`package.json` when they affect how that code builds.
   - Problems in other files you read, such as tests, go in a one-line-each "Out of scope" list under Verification.
3. **Walk the checklist below** for each file.
4. **Write the report** in the output format. Order findings by severity, then by file.

## Checklist (guideline → what to look for)

### Compiler & config
| Guideline | Look for |
|---|---|
| Know which TypeScript options you're using | `strict` off; no `noUncheckedIndexedAccess`; redundant flags; `outDir` and `package.json` `main` that disagree |
| Understand that code generation is independent of types | runtime checks that rely on types (`instanceof` on an interface, for example) |

### Type assertions & `any`
| Guideline | Look for |
|---|---|
| Prefer type annotations to type assertions | `as T`, `<T>x` |
| Don't hide `undefined` with non-null assertions (from "Push null values to the perimeter") | `!` on `find()`, `Map.get()` or indexed access; values that might be missing but are not modelled that way |
| Prefer `unknown` to `any`; use the narrowest scope for `any` | `any` in signatures, `as any`, `JSON.parse` results used untyped |
| Avoid cluttering code with inferable types | annotations on initialised locals and callback params where inference is exact |

### Precise domain modelling (usually the highest-value section)
| Guideline | Look for |
|---|---|
| Prefer types that always represent valid states | sentinel values (`' '`, `-1`, `''`) standing in for "none"; flags that combine into impossible states |
| Prefer more precise alternatives to string types | `string` parameters that only accept a few values → string-literal union |
| Use tagged unions to facilitate narrowing | objects with optional fields that depend on a `kind`/`status` |
| Use `readonly` to avoid errors associated with mutation | fields never reassigned; arrays and objects returned from getters and open to mutation |
| Name types using the language of your problem domain | `data`, `info`, `Item`, or names that shadow globals (`Symbol`, `Map`, `Event`) |
| Use exhaustiveness checking with `never` | `switch`/`if` chains over unions with no `default: assertNever(x)` |

### Functions & APIs
| Guideline | Look for |
|---|---|
| Be liberal in what you accept, strict in what you produce | return types that are wider than necessary; params that are narrower than necessary |
| Put types on whole function expressions where possible | repeated signatures that could share one function type |
| Don't repeat type information in documentation | comments that restate the types; comments that contradict the code |
| Prefer ECMAScript features to TypeScript-only features | `enum` (prefer literal unions), `namespace`, parameter properties in new code |

### General quality (outside the book)
Logic bugs that are visible while reviewing types, duplication, naming conventions (camelCase members, no `_` prefix when `private`/`#` is used), `==` vs `===`, and outdated or misplaced dependencies.
- Cite these as `General quality (<topic>)`.
- Rate them with the same severity scale as everything else. A logic bug is High.

## Output format

Produce exactly these sections, in this order:

```markdown
## Summary
<2–4 sentences: overall verdict, plus the single most important change.>

## Findings
| # | Severity | Location | Guideline | Problem | Fix |
|---|----------|----------|-----------|---------|-----|
| 1 | High | src/orders.ts:42 | Don't hide `undefined` with non-null assertions | `map.get(id)!` assumes the order exists; an unknown id crashes later | Check and throw a domain error, or return `Order \| undefined` |

## Suggested type model
<Only when domain-modelling findings exist. Include type aliases, unions, and public method signatures. Leave out method bodies.>

## Verification
<Commands run and their result, or "tools not run" and why. Then the "Out of scope" list, if any.>
```

**Location** is `path:line`, `path:start-end` for a range, or `path:l1, l2, l3` when the same problem appears in several places. Config files use the same format.

**Guideline** is a name exactly as written in the checklist above.

Severity: **High** = possible runtime bug, or the type system is actively lying. **Medium** = types are weaker than the domain. **Low** = noise, style, or idiom.

## Common mistakes
- Listing lint-rule violations without connecting them to the type-safety reason they matter.
- Saying "use an enum" for string sets. The book prefers string-literal unions.
- Flagging every annotation as redundant. Annotate return types of exported functions and object literals that must match an interface.
- Proposing a rewrite instead of findings. A review reports problems; it does not edit files unless asked to.
