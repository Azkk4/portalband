# GEMINI.md

# PORTAL SEVEN BAND — PROJECT GUIDELINES

## 1. PROJECT OVERVIEW

**Project Name:** Portal Seven Band  
**Project Type:** Band Extracurricular Management Web Application  
**Primary Purpose:** Centralized management system for school band extracurricular activities.

Portal Seven Band is a lightweight web application designed to help extracurricular supervisors and members manage band-related information and activities in one centralized portal.

The application must prioritize:

- Simplicity and ease of use.
- Efficient data management.
- Responsive user interface.
- Maintainable code structure.
- Lightweight architecture.
- Reliability and data consistency.

The application is developed incrementally. Do not assume that all planned features are already implemented.

---

## 2. TECHNOLOGY STACK

Use the existing technology stack unless there is a strong technical reason to change it.

### Backend

- Google Apps Script (GAS).
- Google Sheets as the primary database.
- Google Apps Script services when necessary.

### Frontend

- HTML5.
- CSS3.
- Vanilla JavaScript.

### Development Environment

- Visual Studio Code.
- Google Apps Script CLI (`clasp`).
- Git and GitHub.
- GitHub Copilot.
- Gemini Antigravity.

### Architecture Principles

- No unnecessary frameworks.
- No heavy dependencies.
- Avoid unnecessary external APIs.
- Keep frontend and backend responsibilities separated.
- Use Google Sheets as the existing data source.
- Follow the current project structure.

---

## 3. CURRENT PROJECT STRUCTURE

Existing files:

```text
PortalBand/
├── Code.gs
├── Config.gs
├── Database.gs
├── Index.html
├── Components.html
├── Scripts.html
├── Styles.html
└── GEMINI.md
```

File responsibilities:

| File            | Responsibility                              |
| --------------- | ------------------------------------------- |
| Code.gs         | Web app entry point and server-side routing |
| Config.gs       | Application configuration and constants     |
| Database.gs     | Google Sheets database operations           |
| Index.html      | Main application layout                     |
| Components.html | Reusable HTML components                    |
| Scripts.html    | Frontend JavaScript and interactions        |
| Styles.html     | Application styling                         |
| GEMINI.md       | Project-wide AI development instructions    |

Before modifying code, inspect the existing implementation.

Do not create duplicate files or duplicate functionality without a clear reason.

---

## 4. DATABASE STRUCTURE

The current Google Sheets database contains two sheets.

### 4.1 Sheet: anggota

Existing columns:

| Column    | Description               |
| --------- | ------------------------- |
| No        | Automatic row numbering   |
| ID        | Unique member identifier  |
| Nama      | Member's name             |
| Kelas     | School class              |
| Instrumen | Musical instrument played |
| BandID    | Reference to a band       |
| Status    | Member status             |
| CreatedAt | Creation timestamp        |
| UpdatedAt | Last update timestamp     |

### 4.2 Sheet: grupband

Existing columns:

| Column    | Description            |
| --------- | ---------------------- |
| BandID    | Unique band identifier |
| NamaBand  | Band name              |
| Deskripsi | Band description       |
| Status    | Band status            |
| CreatedAt | Creation timestamp     |
| UpdatedAt | Last update timestamp  |

### Database Rules

1. Use `ID` as the unique identifier for members.
2. Use `BandID` as the unique identifier for bands.
3. `anggota.BandID` references `grupband.BandID`.
4. Never rely exclusively on spreadsheet row numbers as permanent identifiers.
5. Preserve existing column names and their order.
6. Do not rename existing sheets or columns without explicit authorization.
7. Preserve data integrity when updating records.
8. Validate data before writing it to Google Sheets.
9. Use appropriate timestamps for creation and updates.
10. Avoid unnecessary reads and writes to Google Sheets.

### Database Expansion

Future modules may require additional sheets, including:

- Jadwal Latihan.
- Booking Sanggar.
- Pengumuman.
- Inventaris.
- Peminjaman Alat.
- Keuangan.
- Penampilan.

These are planned extensions, not permission to create sheets immediately.

Only introduce new database structures when the corresponding feature is approved.

---

## 5. FUNCTIONAL REQUIREMENTS

The following requirements define the intended application functionality.

### 5.1 Member Management

The application should provide a centralized member directory.

Expected functionality:

- Display member information.
- Search members by name.
- Filter members by class.
- Filter members by band.
- Display instrument assignments.
- Display member status.
- Navigate between member details and related band information.

Future functionality:

- Add members.
- Edit member information.
- Update member status.
- Remove members safely.

### 5.2 Band Management

The application should provide band information management.

Expected functionality:

- Display registered bands.
- Display band names and descriptions.
- Display band status.
- Display members associated with each band.
- Navigate from a band to its members.

Future functionality:

- Create bands.
- Edit band information.
- Update band status.
- Manage member assignments.

### 5.3 Practice Schedule

Planned functionality:

- Display practice schedules.
- Display practice dates and times.
- Display practice locations.
- Associate schedules with bands.
- Allow users to view upcoming activities.

### 5.4 Studio Booking

Planned functionality:

- Display studio availability.
- Display booking schedules.
- Prevent conflicting bookings.
- Associate bookings with responsible bands or members.

### 5.5 Announcements

Planned functionality:

- Display extracurricular announcements.
- Display announcement dates.
- Display announcement details.
- Highlight important announcements.

### 5.6 Inventory and Equipment Lending

Planned functionality:

- Display available musical equipment.
- Track equipment conditions.
- Record borrowing transactions.
- Record equipment returns.
- Monitor equipment availability.

### 5.7 Finance

Planned functionality:

- Record income and expenses.
- Display financial summaries.
- Track transaction dates.
- Categorize financial activities.

### 5.8 Performances and Events

Planned functionality:

- Record performance schedules.
- Display event information.
- Associate performances with participating bands.
- Display event history.

### Implementation Rule

Do not implement all modules at once.

Develop each module incrementally, beginning with the existing Member and Band modules.

---

## 6. NON-FUNCTIONAL REQUIREMENTS

### 6.1 Performance

- Keep the application lightweight.
- Minimize unnecessary Google Sheets API calls.
- Avoid repeatedly fetching identical data.
- Use caching when appropriate.
- Avoid unnecessary frontend libraries.
- Prevent excessive DOM manipulation.
- Keep JavaScript execution efficient.

### 6.2 Responsiveness

The application must work properly on:

- Desktop computers.
- Laptops.
- Tablets.
- Smartphones.

Requirements:

- No horizontal overflow on normal screen sizes.
- Navigation must remain usable on smaller screens.
- Tables must adapt to narrow viewports.
- Buttons and interactive elements must remain accessible.
- Modals and drawers must fit within the viewport.

### 6.3 Maintainability

- Use consistent naming conventions.
- Keep functions focused on a single responsibility.
- Avoid unnecessarily large functions.
- Avoid duplicated code.
- Use reusable components where appropriate.
- Keep frontend and backend logic separated.
- Add comments only when they explain non-obvious logic.

### 6.4 Reliability

- Handle Google Apps Script execution errors.
- Handle missing or empty spreadsheet data.
- Handle invalid input.
- Prevent accidental duplicate operations.
- Maintain consistent database relationships.
- Provide understandable error messages.

### 6.5 Security and Privacy

The application currently uses one shared portal without:

- Login.
- User roles.
- Password authentication.

Do not introduce authentication or role-based access unless explicitly requested.

However, the absence of authentication does not mean all personal information can be publicly displayed.

Sensitive member information includes:

- NIS.
- NISN.
- Place and date of birth.
- Personal WhatsApp numbers.

These fields may be maintained in restricted Google Sheets records but must not be exposed through the public portal.

Do not send sensitive information to the frontend unnecessarily.

Never expose spreadsheet IDs, credentials, private configuration values, or other secrets in client-side JavaScript.

Always escape user-provided content before rendering it into HTML.

### 6.6 Compatibility

- Use features supported by Google Apps Script V8.
- Avoid unnecessary dependencies.
- Ensure compatibility with modern browsers.
- Do not assume that Node.js APIs are available inside Google Apps Script.

---

## 7. UI/UX DESIGN GUIDELINES

The existing UI foundation has already been established.

**IMPORTANT: Preserve the existing visual identity.**

Unless explicitly requested, do not:

- Redesign the entire interface.
- Change the existing color palette.
- Replace the application logo.
- Change the navigation structure.
- Rebuild the sidebar.
- Change the overall layout.
- Introduce a completely different design system.

Prioritize consistency with the existing interface.

### Design Principles

1. Clean and professional appearance.
2. Clear visual hierarchy.
3. Consistent spacing and alignment.
4. Readable typography.
5. Predictable navigation.
6. Appropriate visual feedback.
7. Minimal unnecessary decoration.

### Interaction Requirements

Interactive elements must have meaningful behavior.

Examples:

- Buttons must perform their intended actions.
- Search fields must actually filter data.
- Drawers must open and close correctly.
- Modals must handle user interactions.
- Loading states must be visible when necessary.
- Empty states must be informative.
- Error states must provide understandable feedback.

Never implement visual-only functionality that appears interactive but does nothing.

---

## 8. CODING STANDARDS

### General Rules

- Follow the existing coding style.
- Use descriptive variable and function names.
- Avoid unnecessary global variables.
- Avoid duplicated functions.
- Keep code readable and maintainable.
- Prefer small, focused changes.

### Google Apps Script

Use `google.script.run` for communication between the frontend and backend.

Use:

- `.withSuccessHandler()` for successful operations.
- `.withFailureHandler()` for failed operations.

Keep database operations in the backend.

Do not directly access Google Sheets from frontend JavaScript.

### JavaScript

- Prefer `const` and `let`.
- Avoid unnecessary dependencies.
- Validate data before processing.
- Handle asynchronous operations properly.
- Avoid unsafe HTML insertion.
- Escape dynamic content.

### CSS

- Reuse existing CSS classes.
- Avoid unnecessary inline styles.
- Avoid conflicting selectors.
- Preserve existing responsive breakpoints.
- Keep styles organized.

### Backend Data Operations

- Validate data on the server side.
- Use appropriate error handling.
- Use `LockService` when concurrent writes could cause data conflicts.
- Use soft deletion when appropriate.
- Avoid modifying unrelated spreadsheet records.

---

## 9. AI DEVELOPMENT WORKFLOW AND CREDIT MANAGEMENT

This section is mandatory.

The project uses two AI development tools:

1. Gemini Antigravity.
2. GitHub Copilot.

Both tools have limited AI usage credits. Therefore, AI usage must be efficient and intentional.

### 9.1 Gemini Antigravity Responsibilities

Use Gemini Antigravity primarily for tasks that require broader project understanding.

Appropriate tasks:

- Analyzing the overall application architecture.
- Inspecting relationships between multiple files.
- Planning new modules.
- Identifying architectural problems.
- Reviewing complex UI interactions.
- Diagnosing issues involving multiple components.
- Performing coordinated changes across multiple files when necessary.

Avoid using Gemini Antigravity for:

- Simple syntax corrections.
- Minor CSS adjustments.
- Small variable renaming.
- Simple HTML changes.
- Repetitive code generation.
- Tasks that GitHub Copilot can handle directly.

### 9.2 GitHub Copilot Responsibilities

Use GitHub Copilot as the primary coding assistant for routine implementation.

Appropriate tasks:

- Writing individual functions.
- Implementing simple CRUD operations.
- Creating HTML components.
- Writing CSS adjustments.
- Fixing syntax errors.
- Refactoring small sections.
- Implementing straightforward JavaScript interactions.
- Adding validation.
- Writing simple utility functions.

### 9.3 Credit Conservation Rules

Always follow these rules:

1. Do not perform unnecessary analysis.
2. Do not repeatedly inspect files that have not changed.
3. Do not rewrite entire files when only a small section needs modification.
4. Do not redesign existing UI without explicit instructions.
5. Do not refactor unrelated code.
6. Do not introduce unnecessary dependencies.
7. Do not generate lengthy explanations when concise instructions are sufficient.
8. Do not repeat completed tasks.
9. Avoid implementing multiple unrelated features in one operation.
10. Prefer targeted patches over complete file replacements.

### 9.4 Before Making Changes

Before modifying code:

1. Identify the exact task.
2. Identify the affected files.
3. Inspect only the relevant code.
4. Understand existing dependencies.
5. Determine the smallest safe modification.
6. Implement the change.
7. Verify that existing functionality remains intact.

If the task is already clear, do not ask unnecessary questions.

If an essential requirement is ambiguous, ask one specific clarification before making changes.

### 9.5 After Making Changes

Provide a concise report containing:

- Files modified.
- Changes implemented.
- Important behavior changes.
- Tests performed.
- Known issues, if any.

Clearly distinguish between completed work and work that has not been tested.

---

## 10. DEVELOPMENT STRATEGY

Follow an incremental development approach.

Recommended order:

**Phase 1 — UI Foundation**

- Existing application layout.
- Sidebar and navigation.
- Dashboard foundation.
- Responsive behavior.

**Phase 2 — Database Integration**

- Connect Google Sheets.
- Retrieve member records.
- Retrieve band records.
- Display dynamic data.
- Implement loading, empty, and error states.

**Phase 3 — Member Management**

- Search and filtering.
- Member details.
- Member CRUD.

**Phase 4 — Band Management**

- Band details.
- Member relationships.
- Band CRUD.

**Phase 5 — Supporting Modules**

- Practice schedules.
- Studio booking.
- Announcements.

**Phase 6 — Operational Modules**

- Inventory.
- Equipment lending.
- Finance.
- Performances.

**Phase 7 — Testing and Optimization**

- Functional testing.
- Responsive testing.
- Data integrity testing.
- Performance improvements.
- Bug fixing.

Do not skip existing unfinished work to start unrelated future modules.

---

## 11. TESTING REQUIREMENTS

After every meaningful change, verify:

### Functional Testing

- Does the feature work?
- Does the data load correctly?
- Do user interactions behave correctly?
- Are errors handled properly?

### Database Testing

- Are the correct records retrieved?
- Are existing records preserved?
- Are relationships maintained?
- Are duplicate records prevented where necessary?

### UI Testing

- Does the existing layout remain intact?
- Are elements aligned correctly?
- Do drawers and modals work?
- Is there any horizontal overflow?
- Does the interface work on mobile?

### Regression Testing

- Do existing features still work?
- Does navigation still function?
- Are existing interactions unaffected?

Never claim that a feature has been tested if it has only been implemented.

---

## 12. STRICT DEVELOPMENT RESTRICTIONS

The following restrictions must always be respected.

- Do not change the existing application architecture without justification.
- Do not replace Google Sheets with another database.
- Do not introduce a heavy framework.
- Do not create authentication or roles without approval.
- Do not expose private member information.
- Do not modify existing spreadsheet structures without approval.
- Do not delete existing functionality during refactoring.
- Do not modify unrelated files.
- Do not redesign existing UI without approval.
- Do not invent features that have not been requested.
- Do not assume that planned features are already implemented.

If a change could affect existing functionality or database integrity, explain the risk before proceeding.

---

## 13. FINAL PRIORITY

When making development decisions, follow this priority order:

1. Preserve existing functionality.
2. Maintain database integrity.
3. Satisfy the requested functional requirements.
4. Preserve the established UI/UX.
5. Maintain security and privacy.
6. Keep the application lightweight.
7. Maintain code quality.
8. Minimize unnecessary AI credit consumption.

**Core Principle:**

Build Portal Seven Band as a practical, lightweight, reliable, and maintainable extracurricular management system.

Make small, deliberate, testable improvements rather than large unnecessary changes.

Understand the existing project before modifying it.

Never sacrifice working functionality for unnecessary complexity.
