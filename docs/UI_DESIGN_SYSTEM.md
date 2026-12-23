# MedCore HMS - UI Design System

## 1. Design Objectives

- Professional hospital management interface.
- Clean, modern and consistent visual design.
- Responsive desktop, tablet and mobile layouts.
- Accessible and readable user interfaces.
- Efficient navigation for all nine user roles.
- Reusable frontend components.

## 2. Colour Palette

| Token | Hex | Purpose |
|---|---|---|
| Navy | #0F172A | Sidebar and primary headings |
| Teal | #0D9488 | Primary brand and actions |
| Dark Teal | #0F766E | Primary button background |
| White | #FFFFFF | Cards and surfaces |
| Background | #F1F5F9 | Application background |
| Text | #334155 | Body text |
| Muted | #64748B | Secondary text |
| Border | #E2E8F0 | Component borders |
| Success | #15803D | Successful operations |
| Warning | #B45309 | Warning messages |
| Error | #DC2626 | Errors and destructive actions |
| Information | #2563EB | Informational messages |

Colour combinations must pass accessibility contrast
checks before final implementation.

## 3. Typography

- Font family: Geist or accessible system sans-serif.
- Main heading: 28px.
- Page heading: 24px.
- Section heading: 18px.
- Body text: 14px to 16px.
- Supporting text: 12px to 14px.
- Use consistent font weights and spacing.

## 4. Layout

Desktop:

- Collapsible left sidebar.
- Top navigation header.
- Main content area.
- Responsive dashboard grid.

Tablet:

- Compact or collapsible sidebar.
- Flexible content layout.

Mobile:

- Navigation drawer.
- Single-column dashboard.
- Responsive forms.
- Scrollable data tables where necessary.

## 5. Reusable Components

- Button
- Input
- Select
- Checkbox
- Radio group
- Card
- Data table
- Status badge
- Dialog
- Dropdown menu
- Sidebar
- Header
- Breadcrumbs
- Tabs
- Pagination
- Search field
- Date picker
- Toast notification
- Skeleton loader
- Empty state
- Error state

## 6. Dashboard Design

Hospital Admin:

- Total patients today.
- Revenue today.
- Occupied beds.
- Active doctors.
- Appointment volume over the last seven days.

Doctor:

- Appointment timeline.
- Patient lookup.
- Laboratory approvals.
- Follow-up reminders.
- Recent prescriptions.

Other roles:

- Display role-specific tasks and authorized information.
- Avoid exposing unrelated clinical or financial data.

## 7. Authentication Interface

- Login page.
- Registration page.
- OTP verification page.
- Forgot password page.
- Reset password page.
- Clear validation and error messages.
- No public self-assignment of privileged staff roles.

## 8. Accessibility

- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Accessible form labels.
- Meaningful error messages.
- WCAG AA contrast targets.
- Do not communicate status using colour alone.
- Respect reduced-motion preferences.

## 9. Styling Technologies

- Tailwind CSS.
- Shadcn UI.
- Lucide icons.
- Framer Motion for restrained functional transitions.
- Recharts for analytics.

Prefer Tailwind utility classes and required theme tokens.
Avoid unnecessary custom component CSS files.

## 10. Data Presentation

- Clearly identify synthetic demonstration data.
- Do not expose real patient information.
- Display units and dates consistently.
- Support loading, empty, error and success states.
- Do not present mock data as real hospital activity.

## 11. Implementation Status

Design system: Proposed.
Shared components: Pending.
Responsive layouts: Pending.
Dashboard implementation: Pending.
Accessibility testing: Pending.
Visual verification: Pending.
