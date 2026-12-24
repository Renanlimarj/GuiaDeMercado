

# Guia de Mercado Constitution

## Core Principles

### I. Library-First Architecture

Every feature MUST be implemented first as a standalone, self-contained library before being
integrated into any application shell, UI layer, or external delivery mechanism. Each library MUST
have a single clear domain or utility purpose, expose an explicit public API, include clear
documentation, and be independently testable without booting the host application.
Organizational-only or pass-through wrapper libraries that add no standalone capability MUST NOT be
created.

**Rationale**: Implementing features as standalone libraries decouples business logic from
presentation and infrastructure layers, maximizes reuse, and keeps modules small and verifiable.

### II. Strict Test-Driven Development (NON-NEGOTIABLE)

Test-Driven Development (TDD) is strictly mandatory for all production code. Every feature and bug
fix MUST follow the Red-Green-Refactor cycle: write failing automated tests that specify the
required behavior first, verify that the tests fail for the expected reason, write the minimal
implementation needed to pass them, and refactor while keeping the entire test suite green.
Production code MUST NOT be written ahead of its tests, and failing tests MUST NOT be skipped or
weakened to achieve a passing build.

**Rationale**: Strict TDD ensures every requirement is backed by an executable specification,
prevents regressions, and naturally enforces clean, decoupled library interfaces.

### III. Functional Programming Patterns

All standalone libraries and application logic MUST prefer functional programming patterns over
imperative, stateful, or inheritance-heavy object-oriented designs. Core logic MUST be authored as
pure, deterministic functions operating on immutable data structures without mutating inputs or
shared state. Complex workflows MUST be built via function composition and declarative data
transformations, with all side effects (network calls, storage, DOM/UI updates, clocks,
randomness) explicitly isolated at system boundaries. Any departure from functional style (for
example, due to third-party framework requirements or verified performance bottlenecks) MUST be
strictly localized and justified in writing.

**Rationale**: Pure functions and immutable data eliminate whole classes of state-mutation bugs,
simplify code comprehension, and make unit testing fast and deterministic.

### IV. Mobile-First Application

The entire application—navigation, workflows, state persistence, layouts, and delivery—MUST be
architected and built as a mobile-first application targeting small viewports (starting at 320px
to 375px), touch input, mobile keyboards, device safe-area insets, and intermittent mobile
connectivity as the primary runtime environment. Tablet and desktop experiences MUST be delivered
exclusively through progressive enhancement on top of the mobile baseline rather than adapting
desktop flows downward. Critical user actions MUST work reliably via touch without hover-only
triggers, preserve usability without horizontal overflow, and handle offline or degraded network
states gracefully without data loss.

**Rationale**: Building mobile-first at the application level—not merely in stylesheets—ensures
core user journeys remain resilient, ergonomic, and fast on the primary devices users rely on.

### V. Code Quality Standards

All production and test code MUST enforce strict static typing, automated formatting, and linting
with zero unresolved errors or warnings in continuous integration. Functions and modules MUST
remain concise, single-purpose, and readable with low cyclomatic complexity; duplicated domain
logic MUST be extracted into shared standalone libraries. Error handling MUST be explicit and typed
at every boundary; silent exception swallowing, unexplained magic literals, unused exports, and
commented-out dead code MUST NOT be merged.

**Rationale**: Objective, automated quality standards curb technical debt, keep modules easy to
reason about, and maintain uniform craftsmanship across the entire codebase.

### VI. Comprehensive Testing Standards

Building on strict TDD (Principle II), every feature MUST maintain a balanced, deterministic test
suite across three layers: fast isolated unit tests for pure library logic, contract and
integration tests for library interfaces, shared schemas, and boundary adapters, and end-to-end
tests covering critical user journeys executed primarily against mobile viewport profiles and
touch interactions. Tests MUST be independent, repeatable, and isolated from live external services
or arbitrary timing delays; flaky tests MUST be treated as merge-blocking defects. Suites MUST
verify happy paths, boundary conditions, invalid inputs, error recovery, offline/degraded states,
and UI accessibility assertions.

**Rationale**: Layered, deterministic testing validates internal correctness, boundary contracts,
and mobile application flows, enabling safe, frequent refactoring without regressions.

### VII. User Experience Consistency

All user-facing screens and components MUST draw from a single shared system of design tokens
(color, typography, spacing, radii, elevation) and reusable UI primitives to preserve visual and
behavioral uniformity across the application. Every asynchronous or user-initiated workflow MUST
implement consistent, accessible feedback states—loading, empty, error/recovery, and success—using
uniform terminology and interaction patterns. Interfaces MUST conform to WCAG 2.1 Level AA
accessibility requirements, including contrast ratios, semantic markup, keyboard navigation,
touch targets of at least 44x44px, and zero hover-only critical controls aligned with mobile-first
application ergonomics (Principle IV).

**Rationale**: Predictable interaction patterns, coherent visual design, and baseline accessibility
lower cognitive load, reinforce user trust, and prevent UI drift as features expand.

### VIII. Performance Requirements

Every user-facing feature and standalone library MUST meet explicit, measurable performance budgets
evaluated under realistic mobile constraints (mid-tier mobile hardware and throttled 4G networks).
Web interfaces MUST meet Core Web Vitals "Good" thresholds (LCP <= 2.5s, INP <= 200ms, CLS <= 0.1),
deliver immediate visual feedback (<100ms) for local interactions, avoid long main-thread blocking
tasks, and minimize unnecessary background work or animations to preserve mobile CPU and battery.
Payloads MUST be kept lean through code splitting, tree shaking, asset optimization, and lazy
loading of non-critical resources; library and data-access code MUST avoid redundant I/O, N+1
query patterns, and unbounded memory growth.

**Rationale**: Enforcing measurable mobile-constrained performance budgets from day one guarantees
fast, responsive, and battery-friendly experiences on real-world devices and variable networks.

## Architectural & Technical Constraints

- **Unidirectional Dependencies**: Application shells and UI components MAY depend on standalone
  libraries, whereas standalone libraries MUST NOT depend on UI frameworks, routing layers, or
  presentation-specific state.
- **Pure Core, Impure Shell**: Domain calculations, validation, and data transformations MUST live
  in pure library functions; side-effectful adapters MUST be injected at the boundary.
- **Isolated Testability**: Every library MUST execute its unit test suite in isolation without
  requiring a live UI server, browser environment, or external network connectivity.
- **Mobile-First Application Baseline**: Responsive styles MUST default to mobile viewports with
  additive breakpoints; layouts MUST respect dynamic viewport units and safe-area insets;
  interactive flows MUST avoid hover-only dependencies and handle intermittent connectivity safely.
- **Design System & Accessibility Baseline**: UI features MUST compose shared design tokens and
  accessible UI primitives rather than introducing one-off styling or ad-hoc interactive widgets.
- **Performance Budgets**: Surface-level performance and bundle-size budgets MUST be declared and
  verified automatically under mobile throttling; regressions exceeding thresholds MUST block
  release until resolved.

## Development Workflow & Quality Gates

- **Design Gate**: Feature specifications and plans MUST explicitly identify standalone library
  module(s), pure-functional API contracts, mobile-first application flows and UX states (loading,
  empty, error, success, degraded network), and target performance budgets before coding begins.
- **Static Quality Gate**: Automated static type-checking, linting, and formatting checks MUST pass
  with zero errors or warnings before a change is eligible for review or merge.
- **TDD & Testing Gate**: Every task and pull request MUST follow Red-Green-Refactor discipline and
  pass all unit, contract/integration, and mobile-viewport end-to-end tests with zero skipped or
  flaky tests.
- **Review & Performance Gate**: Code reviews MUST explicitly verify compliance with Library-First
  boundaries, functional purity/immutability, code quality, UX consistency/accessibility,
  mobile-first application ergonomics, and performance budgets.
- **Exception Handling**: Any unavoidable deviation from these principles MUST be documented with
  concrete technical rationale, scoped remediation criteria, and maintainer approval before
  implementation proceeds.

## Governance

This Constitution supersedes all ad-hoc conventions and undocumented practices across the project.
All specifications, implementation plans, task lists, and pull requests MUST verify compliance with
every Core Principle and quality gate defined above.

Amendments to this Constitution MUST be proposed in writing with a clear rationale, a summary of
impacted principles, a semantic version bump classification, and a migration plan for any existing
code affected by the change. Amendments take effect only after explicit maintainer approval.

Versioning follows Semantic Versioning (`MAJOR.MINOR.PATCH`):
- **MAJOR**: Backward-incompatible principle removals, weakenings, or fundamental redefinitions.
- **MINOR**: Addition of new principles or sections, or material expansion of governance rules.
- **PATCH**: Clarifications, wording improvements, or non-semantic editorial fixes.

**Version**: 1.2.0 | **Ratified**: 2026-12-24 | **Last Amended**: 2026-12-24
