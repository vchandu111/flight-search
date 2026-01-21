# Streamlit Cheat Sheet - Version 3 Dark Theme Layout Plan

## Overview
This document outlines the complete design specifications and layout rules for the Streamlit API Cheat Sheet carousel (Version 3 - Dark Theme). The layout is optimized for both screen viewing and printing, with each card printing on a separate page.

---

## 📐 Card Dimensions & Layout

### Card Specifications
- **Width**: `540px` (fixed)
- **Height**: `675px` (fixed)
- **Aspect Ratio**: 4:5 (540:675)
- **Border Radius**: `24px` (screen only, removed in print)
- **Border**: `1px solid rgba(6, 182, 212, 0.2)`

### Container Layout
- **Container Max Width**: `1400px`
- **Container Display**: `flex` with `flex-wrap: wrap`
- **Gap Between Cards**: `30px`
- **Justification**: `center`
- **Body Padding**: `40px 20px`

### Print Configuration
- **Page Size**: `540px × 675px` (matches card dimensions)
- **Page Break**: Each slide prints on a separate page
- **Print Behavior**: 
  - `page-break-after: always` on all slides except last
  - `break-after: page` for modern browsers
  - Border radius removed (`border-radius: 0`)
  - Box shadows removed
  - Colors preserved (`print-color-adjust: exact`)

---

## 🎨 Color Palette

### CSS Variables (Defined in `:root`)
```css
--primary: #06b6d4          /* Cyan - Primary accent color */
--primary-dark: #0891b2     /* Darker cyan variant */
--accent: #f59e0b           /* Amber/Orange - Secondary accent */
--neon: #00f5ff             /* Bright cyan - Neon effects */
--text-light: #f1f5f9       /* Light gray - Primary text */
--text-gray: #94a3b8        /* Medium gray - Secondary text */
--bg-dark: #0f172a          /* Dark blue-gray - Card background */
--bg-card: #1e293b          /* Slightly lighter - Header/panel background */
```

### Background Colors
- **Body Background**: `#020617` (darkest)
- **Card Background**: `var(--bg-dark)` = `#0f172a`
- **Header/Panel Background**: `var(--bg-card)` = `#1e293b`
- **Code Block Background**: `#0a0f1a` (darkest for contrast)

### Text Colors
- **Primary Text**: `var(--text-light)` = `#f1f5f9`
- **Secondary Text**: `var(--text-gray)` = `#94a3b8`
- **Neon Text**: `var(--neon)` = `#00f5ff` (with glow effect)
- **Accent Text**: `var(--accent)` = `#f59e0b`

### Code Syntax Highlighting
- **Keywords**: `#06b6d4` (cyan)
- **Strings**: `#fbbf24` (amber)
- **Functions**: `#60a5fa` (blue)
- **Comments**: `#64748b` (gray, italic)

---

## 🔤 Typography

### Font Families
- **Primary Font**: `"Plus Jakarta Sans"` (sans-serif)
  - Weights: 400, 500, 600, 700, 800
- **Monospace Font**: `"Fira Code"` (for code and badges)
  - Weights: 400, 500, 600

### Font Sizes

#### Cover Slide
- **Title**: `62px` (font-weight: 800, line-height: 1.1)
- **Subtitle**: `20px` (font-weight: 500, line-height: 1.5)
- **Badge**: `12px` (font-weight: 700, uppercase)
- **Version**: `13px` (font-weight: 600)
- **Feature Text**: `15px` (font-weight: 600)
- **Feature Icon**: `28px`

#### Content Slides
- **Content Title**: `27px` (font-weight: 800, line-height: 1.2)
- **Content Number Badge**: `11px` (font-weight: 700)
- **Code Label**: `11px` (font-weight: 700, uppercase)
- **Code Block**: `13px` (line-height: 1.7)
- **Key Points Title**: `12px` (font-weight: 800, uppercase)
- **Key Point Text**: `14px` (font-weight: 500, line-height: 1.6)
- **Key Point Bullet**: `18px` (font-weight: 800)

### Letter Spacing
- **Cover Title**: `-2px` (negative for large text)
- **Badges/Labels**: `1px` (uppercase text)
- **Key Points Title**: `0.8px`

---

## 🎯 Component Specifications

### Cover Slide (`.cover-slide`)

#### Structure
- Background: `var(--bg-dark)`
- Position: `relative` with `overflow: hidden`
- Decorative gradients via `::before` and `::after` pseudo-elements

#### Decorative Elements
- **Top-right gradient**: 
  - Position: `top: -100px, right: -100px`
  - Size: `300px × 300px`
  - Color: `rgba(6, 182, 212, 0.3)`
  - Blur: `60px`
- **Bottom-left gradient**:
  - Position: `bottom: -80px, left: -80px`
  - Size: `250px × 250px`
  - Color: `rgba(245, 158, 11, 0.2)`
  - Blur: `50px`

#### Content Padding
- **Cover Content**: `50px 45px` (top/bottom, left/right)

#### Header Section (`.cover-header`)
- Display: `flex` with `space-between`
- Margin bottom: `40px`

#### Badge (`.cover-badge`)
- Background: `rgba(6, 182, 212, 0.15)`
- Border: `1px solid var(--primary)`
- Padding: `8px 20px`
- Border radius: `8px`
- Box shadow: `0 0 20px rgba(6, 182, 212, 0.3)`

#### Feature Rows (`.feature-row`)
- Display: `flex` with `align-items: center`
- Gap: `16px`
- Padding: `16px 20px`
- Background: `var(--bg-card)`
- Border radius: `12px`
- Border left: `3px solid var(--primary)`
- Box shadow: `0 4px 20px rgba(0, 0, 0, 0.3)`
- Gap between rows: `14px`

---

### Content Slides (`.slide` with `.content-header`)

#### Header (`.content-header`)
- Background: `var(--bg-card)`
- Padding: `28px 38px`
- Border bottom: `2px solid rgba(6, 182, 212, 0.3)`
- Position: `relative`

#### Header Accent Line (`.content-header::before`)
- Position: `absolute, bottom: 0, left: 0`
- Width: `120px`
- Height: `2px`
- Background: `var(--primary)`
- Box shadow: `0 0 10px var(--primary)`

#### Content Number Badge (`.content-number`)
- Position: `absolute, top: 28px, right: 38px`
- Background: `rgba(6, 182, 212, 0.15)`
- Border: `1px solid var(--primary)`
- Padding: `6px 14px`
- Border radius: `6px`

#### Body (`.content-body`)
- Flex: `1` (takes remaining space)
- Padding: `32px 38px`
- Background: `var(--bg-dark)`
- Overflow: `auto` (vertical scrolling if needed)

---

### Code Sections

#### Code Section Container (`.code-section`)
- Margin bottom: `24px`

#### Code Label (`.code-label`)
- Font size: `11px`
- Font weight: `700`
- Color: `var(--primary)`
- Text transform: `uppercase`
- Letter spacing: `1px`
- Margin bottom: `12px`
- Display: `flex` with `align-items: center`
- Gap: `8px`

#### Code Block (`.code-block`)
- Background: `#0a0f1a`
- Border radius: `12px`
- Padding: `22px`
- Font family: `"Fira Code", monospace`
- Font size: `13px`
- Line height: `1.7`
- Border: `1px solid rgba(6, 182, 212, 0.2)`
- Box shadow: `0 0 20px rgba(0, 0, 0, 0.5)`
- Overflow: `auto` (horizontal scrolling if needed)

---

### Key Points Section (`.key-points`)

#### Container
- Background: `var(--bg-card)`
- Border radius: `12px`
- Padding: `22px`
- Margin top: `24px`
- Border: `1px solid rgba(6, 182, 212, 0.2)`
- Box shadow: `0 4px 20px rgba(0, 0, 0, 0.3)`

#### Title (`.key-points-title`)
- Font size: `12px`
- Font weight: `800`
- Color: `var(--primary)`
- Text transform: `uppercase`
- Letter spacing: `0.8px`
- Margin bottom: `14px`

#### Key Point Item (`.key-point`)
- Display: `flex`
- Gap: `12px`
- Margin bottom: `12px` (last child: `0`)
- Font size: `14px`
- Line height: `1.6`
- Font weight: `500`

#### Bullet (`.key-point .bullet`)
- Color: `var(--accent)`
- Font weight: `800`
- Font size: `18px`
- Flex shrink: `0`

---

## 📦 Box Shadows & Effects

### Card Shadow
```css
box-shadow: 
  0 0 40px rgba(6, 182, 212, 0.3),
  0 20px 60px rgba(0, 0, 0, 0.5);
```

### Cover Badge Shadow
```css
box-shadow: 0 0 20px rgba(6, 182, 212, 0.3);
```

### Feature Row Shadow
```css
box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
```

### Code Block Shadow
```css
box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
```

### Key Points Shadow
```css
box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
```

### Neon Text Glow
```css
text-shadow: 0 0 20px rgba(0, 245, 255, 0.5);
```

---

## 🖨️ Print Configuration

### Print Media Query Rules

#### Global Print Settings
- Color adjustment: `exact` (preserves all colors)
- Applied to all elements with `*` selector

#### HTML/Body Print Settings
- Width: `540px` (matches card width)
- Margin: `0`
- Padding: `0`
- Background: `#0f172a`

#### Container Print Settings
- Display: `block` (removes flex layout)
- Width: `540px`
- Padding: `0`
- Margin: `0`

#### Slide Print Settings
- Width: `540px` (fixed)
- Height: `675px` (fixed)
- Border radius: `0` (removed)
- Box shadow: `none` (removed)
- Margin: `0`
- Page break: `always` (except last slide)
- Overflow: `hidden`

#### Page Size Declaration
```css
@page {
  size: 540px 675px;
  margin: 0;
}
```

### Print Behavior
- **One page per slide**: Each `.slide` element prints on a separate page
- **Last slide exception**: Last slide does not have a page break after it
- **Exact dimensions**: Each printed page is exactly 540px × 675px
- **Color preservation**: All colors are preserved in print
- **No borders/shadows**: Decorative elements removed for clean printing

---

## 📱 Responsive Considerations

### Current Implementation
- **Flex-wrap**: Cards wrap to new lines on smaller screens
- **Gap**: Maintains 30px gap between cards
- **Max-width container**: Prevents cards from spreading too wide
- **Fixed card dimensions**: Cards maintain 540px × 675px at all screen sizes

### Print Optimization
- Print layout is optimized for single-page printing
- Each card prints at exact dimensions without scaling
- No responsive adjustments needed for print (fixed size)

---

## 🎯 Design Principles

1. **Dark Theme First**: All colors optimized for dark backgrounds
2. **High Contrast**: Text and code maintain readability
3. **Neon Accents**: Strategic use of neon colors for emphasis
4. **Consistent Spacing**: Uniform padding and margins throughout
5. **Typography Hierarchy**: Clear size and weight distinctions
6. **Print-Ready**: Each card designed to print perfectly on one page
7. **Code Readability**: Syntax highlighting with appropriate colors
8. **Visual Depth**: Layered shadows and gradients create depth

---

## 📝 Usage Notes

### Adding New Slides
1. Create a new `<div class="slide">` element
2. Use `.cover-slide` class for the first slide (cover page)
3. Use `.content-header` and `.content-body` for content slides
4. Update slide numbers in `.content-number` badges
5. Ensure content fits within 540px × 675px dimensions

### Maintaining Print Functionality
- Always include `page-break-after: always` on slides (except last)
- Keep card dimensions at exactly 540px × 675px
- Test print preview to ensure one page per slide
- Use `@page` rule to set exact page size

### Color Consistency
- Always use CSS variables for colors
- Maintain contrast ratios for accessibility
- Test print colors to ensure they render correctly

---

## ✅ Checklist for New Content

- [ ] Card dimensions: 540px × 675px
- [ ] Content fits within card boundaries
- [ ] Slide number badge updated
- [ ] Colors use CSS variables
- [ ] Typography follows size hierarchy
- [ ] Spacing matches specifications
- [ ] Print preview shows one page per slide
- [ ] Code syntax highlighting applied
- [ ] Shadows and effects consistent
- [ ] Responsive wrapping works correctly

---

## 🔧 Technical Details

### Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Print functionality tested in Chrome and Safari
- CSS Grid/Flexbox support required
- CSS Custom Properties (variables) required

### Dependencies
- Google Fonts: Plus Jakarta Sans, Fira Code
- No JavaScript required
- Pure CSS implementation

### File Structure
```
Streamlit Cheatsheet/
├── version_3_dark.html    # Main HTML file
└── README.md              # This documentation
```

---

**Last Updated**: Based on version_3_dark.html structure
**Version**: 3.0 (Dark Theme)
**Print Ready**: ✅ Yes (Cmd+P / Ctrl+P prints one page per slide)

