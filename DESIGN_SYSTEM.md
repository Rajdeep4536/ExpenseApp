# SpendWise - UI/UX Design Guide

## 🎨 Visual Design System

### Color Palette

#### Primary Colors

```
Primary Blue: #1C6CFF
  - Used for: Buttons, primary CTAs, highlights, balance cards
  - Dark variant: #1657CC
  - Light variant: #E8F0FF

Background: #F7F7FB
  - Main app background
  - Light, neutral base
```

#### Status Colors

```
Success: #12B76A
  - Used for: Positive values, confirmations, earnings

Danger: #F04438
  - Used for: Warnings, debts, negative actions

Warning: #F59E0B
  - Used for: Cautions, alerts, attention-needed items
```

#### Neutral Colors

```
Text Primary: #101828
  - Main text color
  - Headers and body text

Text Muted: #667085
  - Secondary text
  - Labels, hints

Text Soft: #98A2B3
  - Tertiary text
  - Disabled states
```

#### Chart Colors

```
Chart 1: #6366F1 (Indigo)
Chart 2: #14B8A6 (Teal)
Chart 3: #F59E0B (Amber)
Chart 4: #EC4899 (Pink)
Chart 5: #64748B (Slate)
```

---

## 📐 Spacing Guidelines

### 8px Grid System

All spacing values are multiples of 8px:

```
4px   (xs)   - Minimal spacing
8px   (sm)   - Micro spacing
12px  (md)   - Small spacing
16px  (lg)   - Standard spacing ⭐ Most common
20px  (xl)   - Large spacing
24px  (xxl)  - Extra large spacing
32px  (xxxl) - Maximum spacing
```

### Application Examples

- **Horizontal padding**: Usually `spacing.lg` (16px)
- **Vertical padding**: Usually `spacing.xl` (20px)
- **Gap between items**: Usually `spacing.md` (12px)
- **Margin between sections**: Usually `spacing.xxl` (24px)

---

## 🎯 Typography

### Font Weights

- Regular: 400
- Medium: 500
- Semi-Bold: 600
- Bold: 700

### Heading Styles

```
H1: 32px, weight 700
   Used for: Main page titles
   Line-height: 40px

H2: 28px, weight 700
   Used for: Section titles
   Line-height: 36px

H3: 24px, weight 600
   Used for: Sub-section titles
   Line-height: 32px

H4: 20px, weight 600
   Used for: Card titles
   Line-height: 28px
```

### Body Styles

```
Body 1: 16px, weight 400
   Used for: Main body text, large labels
   Line-height: 24px

Body 2: 14px, weight 400
   Used for: Secondary text
   Line-height: 20px

Caption: 12px, weight 400
   Used for: Small labels, hints
   Line-height: 16px
```

### Button Text

```
Button: 16px, weight 600
   Used for: All button labels
   Line-height: 24px
```

---

## 🔲 Border Radius

### Radius Scale

```
8px   (sm)   - Small buttons, chips, input fields
12px  (md)   - Standard cards, modals, text input
16px  (lg)   - Large cards, main container
20px  (xl)   - Balance cards, feature cards
24px  (xxl)  - Large modal dialogs
999px (pill) - Fully rounded pills, circular badges
```

### Usage Guidelines

- **Small components** (buttons, chips): `radius.sm` (8px)
- **Standard cards**: `radius.md` (12px)
- **Feature cards**: `radius.lg` (16px)
- **Balance card**: `radius.xl` (20px)
- **Modal dialogs**: `radius.xxl` (24px)

---

## 🌑 Shadow System

### Card Shadow

```
Elevation: 4
Opacity: 0.08
Radius: 14px
Offset: Y: 8px

Used for: Cards, regular elevation
```

### Floating Shadow

```
Elevation: 8
Opacity: 0.28
Radius: 18px
Offset: Y: 10px
Color: Primary (blue tint)

Used for: Floating buttons, floating panels
```

### Medium Shadow

```
Elevation: 3
Opacity: 0.12
Radius: 8px
Offset: Y: 4px

Used for: Smaller elevated elements
```

---

## 🎬 Animation Guidelines

### Splash Screen

- **Duration**: 3 seconds
- **Animation**: Fade in + Scale (0.8 → 1.0)
- **Timing**: 800ms animation, 2.2s static display

### Screen Transitions

- **Duration**: 300-400ms
- **Type**: Slide from right (standard React Navigation)
- **Easing**: Default EaseOut

### Button Press

- **Scale**: 0.94 - 0.96
- **Duration**: 100-150ms
- **Feedback**: Opacity + Scale

### Card Tap

- **Scale**: 0.98 - 1.0
- **Duration**: 100-200ms
- **Opacity**: 0.8 - 1.0

### List Animations

- **Stagger**: 50-100ms between items
- **Duration**: 300-500ms
- **Type**: Slide up + Fade in

---

## 📏 Component Sizing

### Button Heights

```
Small button: 36px
Standard button: 44px (⭐ Most common)
Large button: 52px
Icon button: 44px × 44px
```

### Input Fields

```
Text input height: 44px
Textarea height: 100-120px
Multi-line: 3+ lines of 20px each
```

### Card Dimensions

```
Balance card: Full width, ~140px height
Stat card: Full width, ~100px height
Feature card: Full width, variable height
Transaction item: Full width, 60px height
```

### Avatar Sizes

```
Small: 32px
Medium: 44px
Large: 56px (profile page)
Extra-large: 80px+ (profile header)
```

---

## 🖼️ Screen Layouts

### Home Screen Structure

```
┌─────────────────────────┐
│ Header (greeting)       │  16px padding
│ Hi Rajdeep             │
├─────────────────────────┤
│                         │
│   Balance Card          │  Full width, primary color
│   ₹12,450              │
│   ↓ 12% vs last month   │
│                         │
├─────────────────────────┤
│ Categories Section      │  20px vertical margin
│ [Food] [Travel] [...]  │
├─────────────────────────┤
│ Quick Actions           │  20px vertical margin
│ [Add] [Split] [Insights]│
├─────────────────────────┤
│ Recent Transactions     │  20px vertical margin
│ [Transaction items]    │
└─────────────────────────┘
```

### Add Expense Screen Structure

```
┌─────────────────────────┐
│ Close Button    [X]     │  16px padding
│ New Expense             │
│ Add Expense             │
├─────────────────────────┤
│   Amount Card           │  24px padding (emphasized)
│   Enter Amount          │
│   ₹ | [0000000]        │
├─────────────────────────┤
│ Select Category         │  20px vertical margin
│ [Category chips]        │
├─────────────────────────┤
│ Notes (Optional)        │  20px vertical margin
│ [Text input area]       │
├─────────────────────────┤
│ [Save Expense Button]   │  Full width button
└─────────────────────────┘
```

### Profile Screen Structure

```
┌─────────────────────────┐
│ Profile                 │  16px padding
│ Account Settings        │
├─────────────────────────┤
│  [RD]  Rajdeep         │  Avatar + Info card
│        rajdeep@ex.com  │
│        [Edit Profile]   │
├─────────────────────────┤
│ Total Spent  Total Month│  Stat cards in 2-column layout
│ ₹12,450      ₹2,150     │
├─────────────────────────┤
│ Preferences Section     │  20px vertical margin
│ Dark Mode [Toggle]      │
├─────────────────────────┤
│ Settings Section        │  20px vertical margin
│ 🔔 Notifications        │
│ 🔒 Security & Privacy   │
│ 💳 Payment Methods      │
│ ...                     │
├─────────────────────────┤
│ [Logout Button]         │  Full width button (danger)
│ Version 1.0.0           │  Center aligned text
└─────────────────────────┘
```

---

## 🎭 Dark Mode (Future)

### Dark Palette Mapping

```
Light            →  Dark
─────────────────────────
#F7F7FB (bg)     →  #0F1419
#FFFFFF (surface)→  #1A1F2E
#101828 (text)   →  #F5F5F7
#667085 (muted)  →  #A0A9B8
#1C6CFF (primary)→  #60A5FA
```

---

## ✨ Visual Hierarchy

### Page Structure

1. **Header** - Screen title + subtitle (32px, 14px)
2. **Hero** - Main content (Balance card, amount input)
3. **Primary Sections** - Important content blocks
4. **Secondary Sections** - Supporting information
5. **Footer** - Actions, CTAs

### Text Hierarchy

1. **Heading** - Page title (28-32px, weight 700)
2. **Subheading** - Section title (20-24px, weight 600)
3. **Body** - Main text (14-16px, weight 400)
4. **Label** - Captions, secondary (12-14px, weight 500)
5. **Hint** - Muted text (12px, weight 400)

### Color Hierarchy

1. **Primary** - Main CTAs, highlights
2. **Secondary** - Secondary CTAs, accents
3. **Surface** - Cards, containers
4. **Muted** - Secondary text, disabled
5. **Border** - Dividers, edges

---

## 📊 Data Visualization

### Chart Colors

Use the chart color palette in order:

- 1st series: `#6366F1` (Indigo)
- 2nd series: `#14B8A6` (Teal)
- 3rd series: `#F59E0B` (Amber)
- 4th series: `#EC4899` (Pink)
- 5th series: `#64748B` (Slate)

### Chart Labels

- **Title**: 15px, weight 600, text color
- **Legend**: 12px, weight 400, muted color
- **Value labels**: 14px, weight 600, text color

---

## 🔔 Interactive States

### Button States

```
Normal:      Primary color, full opacity
Hovered:     Scale 0.98
Pressed:     Scale 0.94, opacity 0.8
Disabled:    Opacity 0.5, no interaction
Loading:     Spinner, disabled state
```

### Card States

```
Normal:      Full opacity, shadow.card
Hovered:     Slight scale (1.02), shadow.medium
Pressed:     Scale 0.98, shadow.card
Focused:     Border highlight
```

### Input States

```
Idle:        Border: #E7EAF3
Focused:     Border: #1C6CFF (primary)
Valid:       Border: #12B76A (success)
Error:       Border: #F04438 (danger), error text shown
Disabled:    Opacity 0.5, cursor disabled
```

---

## 🎯 Best Practices

### Do's ✅

- Use consistent spacing (8px grid)
- Apply shadows for depth
- Use brand colors intentionally
- Maintain typography hierarchy
- Keep animations subtle and purposeful
- Use color for status and meaning

### Don'ts ❌

- Don't mix spacing values
- Don't use random border radius
- Don't overuse animations
- Don't violate color contrast (WCAG AA)
- Don't use colors randomly
- Don't forget touch target size (44px minimum)

---

## 📱 Responsive Design

### Screen Size Handling

- **Padding**: 16px on sides (adjustable for tablets)
- **Full-width elements**: Content width with side padding
- **Flex layouts**: Use `flex: 1` for responsive sizing
- **Gap**: Use `gap` property for consistent spacing

### Touch Targets

- **Minimum**: 44px × 44px
- **Comfortable**: 48px × 48px
- **Buttons**: Height 44px (standard)
- **Icons**: 24px (with padding for 44px target)

---

## 🎨 Customization

### Changing Brand Colors

Edit `src/theme/colors.ts`:

```typescript
primary: '#YourColor',
success: '#YourColor',
danger: '#YourColor',
```

### Adjusting Typography

Edit `src/theme/theme.ts`:

```typescript
typography: {
  h1: {fontSize: 32, fontWeight: '700'},
  // ... update as needed
}
```

### Modifying Spacing

Edit `src/theme/theme.ts`:

```typescript
spacing: {
  xs: 4,
  sm: 8,
  // ... adjust scale as needed
}
```

---

**Design System Version**: 1.0.0  
**Last Updated**: April 3, 2026  
**Maintained By**: Development Team
