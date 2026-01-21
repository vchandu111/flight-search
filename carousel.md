You are a senior frontend developer.

Goal:
Create a React component that displays educational content in a carousel/slide format, similar to a LinkedIn carousel post.

Design Requirements:

1. **Layout Structure:**

   - Multiple slides displayed in a flex-wrap grid layout
   - Each slide: 540px width × 700px minimum height (can expand based on content)
   - Slides arranged horizontally with wrapping, centered on page
   - Max container width: 1400px, centered
   - Gap between slides: 30px (both horizontal and vertical)
   - Background: light gray (#f1f5f9)
   - No scrolling on slides - content must fit within slide dimensions or slide expands

2. **Slide Types:**

   a) **Banner Slide:**

   - Background: light blue (#bbe1fa)
   - Decorative blurred circles (absolute positioned)
   - Contains:
     - Logo/icon: Lucide React icon (60×60px), dark blue (#0f4c75)
     - Badge: dark blue background (#1e3a8a), white text, rounded pill shape
     - Large title: 58px, bold (1000 weight), dark blue (#0f4c75), monospace font
     - Accent color for numbers/keywords: orange (#f59e0b)
     - Tagline: 20px, positioned at bottom with margin-top: auto

   b) **Cover Slide (All Terms Overview):**

   - Background: pure white (#ffffff)
   - No decorative gradients
   - Contains:
     - Title: 38px, bold, dark text (#0f172a)
     - Subtitle: 16px, gray text (#64748b)
     - Terms Grid: 2-column grid layout
     - Each term card:
       - White background with shadow
       - Icon with gradient background (from #6366f1 to #4f46e5)
       - Numbered label (1-12)
       - Term title: 14px, bold
       - Term subtitle: 11px, gray
     - Footer: 14px, primary color (#6366f1)

   c) **Content Slides:**

   - Header section: light blue background (#bbe1fa), padding 20px 38px
   - Header contains:
     - Icon: Lucide React icon in gradient background box (12×12, gradient from #6366f1 to #4f46e5)
     - Title: 28px, bold (800 weight), dark text (#0f172a)
     - Subtitle: 16px, dark blue (#0f4c75)
   - Body section: white background, padding 20px 38px
   - Contains:
     - Definition section:
       - Label: "DEFINITION" (13px, uppercase, primary color, monospace)
       - Definition text: 16px, dark text, exactly 33 words, line-height 1.5
     - Code Example section:
       - Label: "CODE EXAMPLE" (13px, uppercase, primary color, monospace)
       - Code block: dark background (#1e293b), rounded corners (12px), padding 5% on container, 12px on code block
       - Code font size: 13px
       - Code block height: auto (expands to fit content)
       - Code block width: 90% of container (5% padding on each side)
   - One term per slide
   - No scrolling - content must fit or slide expands

3. **Content Section Styling:**

   - Term/Item name: 28px, bold (800), dark text (#0f172a)
   - Icon background: gradient from #6366f1 to #4f46e5, rounded-lg, shadow-md
   - Icon size: 6×6 (w-6 h-6) for content slides, 5×5 for cover slide
   - Description/Definition: 16px, dark text (#0f172a), line-height 1.5, exactly 33 words
   - Code label: 13px, uppercase, primary color (#6366f1), monospace font (Fira Code)
   - Code block: dark background (#1e293b), rounded corners (12px), padding 12px
   - Code block text width: 90% of container (achieved with 5% padding on container)
   - Syntax highlighting in code (multicolored scheme using react-code-blocks):
     - Keywords: #60a5fa (light blue/cyan) - for, in, def, class, if, else, return, const, let, var, function, etc.
     - Strings: #4ade80 (light green)
     - Functions: #60a5fa (light blue/cyan)
     - Comments: #94a3b8 (light gray, italic)
     - Numbers: #fb923c (orange/light brown)
     - Operators: #60a5fa (light blue/cyan) - =, +, -, =>, etc.
     - Properties: #e2e8f0 (light/white)
     - Booleans: #60a5fa (light blue/cyan) - True, False, true, false
     - Constants: #e2e8f0 (light/white)
     - Built-ins: #60a5fa (light blue/cyan) - print, len, zip, dict, map, filter, etc.
     - Class names: #e2e8f0 (light/white)
     - Variables: #e2e8f0 (light/white)
     - Punctuation: #e2e8f0 (light/white) - brackets, parentheses, commas
     - Base text color: #e2e8f0 (light gray/white)

4. **Typography:**

   - Body font: Comic Sans MS (or similar friendly font)
   - Code font: Fira Code (from Google Fonts) - MUST be applied to all code blocks with !important to override body font
   - Code blocks should use Fira Code with ligatures enabled (font-feature-settings: 'liga' 1, 'calt' 1)
   - Use monospace for titles in banner
   - Ensure code blocks and all their children (tokens, spans) use Fira Code font

5. **Icons:**

   - Use Lucide React icons (lucide-react package)
   - Icons used: Brain, Brackets, Code, Settings, Box, Database, Hash, Zap, Target, Link2, MessageSquare, Sliders
   - Icon styling:
     - White color on gradient background
     - Gradient background: from #6366f1 to #4f46e5
     - Rounded corners: rounded-lg
     - Shadow: shadow-md for content slides, shadow-sm for cover slide

6. **Print Styles:**

   - Each slide on separate page
   - Fixed dimensions: 540px × 700px (minimum)
   - No margins, no shadows
   - Page break after each slide (except last)

7. **Color Palette:**

   - Primary: #6366f1 (indigo)
   - Primary dark: #4f46e5
   - Accent: #f59e0b (orange)
   - Purple light: #a78bfa
   - Text dark: #0f172a
   - Text gray: #64748b
   - Background light: #f8fafc
   - Background white: #ffffff
   - Header blue: #bbe1fa
   - Code background: #1e293b

8. **Content Structure:**

   - Banner slide: Title and branding
   - Cover slide: Grid of all terms with icons and numbers
   - Content slides: One term per slide
   - Each content slide has:
     - Header with icon, title, and subtitle
     - Definition section (exactly 33 words)
     - Code example section
   - Definitions must be exactly 33 words, clear, and beginner-friendly

9. **Technical Requirements:**

   - React component (JSX)
   - Use react-code-blocks library for code syntax highlighting (NOT react-syntax-highlighter)
   - Use dracula theme from react-code-blocks as base
   - Apply custom CSS overrides for multicolored syntax highlighting
   - Use CSS variables for colors where applicable
   - Semantic HTML5
   - Responsive (though slides are fixed size)
   - Clean, well-commented code
   - Print-friendly CSS
   - No header or footer components
   - Code blocks must use Fira Code font with proper CSS selectors to override body font
   - Icons from lucide-react package
   - Slides use min-height to allow expansion, no fixed height constraints
   - Vertical gap between slides: 30px (ensured with margin-bottom and row-gap)

10. **Deliverables:**

    - React component file (.jsx)
    - Use react-code-blocks with CodeBlock component and dracula theme
    - Include Google Fonts link for Fira Code
    - Custom CSS overrides for multicolored syntax highlighting (using !important where needed)
    - CSS rules to ensure Fira Code font is applied to all code block elements and tokens
    - All styles in <style> tag or Tailwind classes
    - Import icons from lucide-react

11. **Code Block Implementation:**

    - Import: `import { CodeBlock, dracula } from "react-code-blocks"`
    - Usage: `<CodeBlock text={code} language="python" theme={dracula} codeBlock showLineNumbers={false} />`
    - Custom style: Set fontFamily to 'Fira Code', background to #1e293b, padding 12px, fontSize 13px
    - Height: auto (expands to fit content)
    - Width: 100% with container padding of 5% to achieve 90% text width
    - CSS overrides: Target all code, pre, token, and code-block elements with Fira Code font and !important
    - Enable font ligatures: font-feature-settings: 'liga' 1, 'calt' 1
    - Overflow: visible (no scrolling)

12. **Spacing and Layout:**
    - Gap between slides: 30px (both horizontal and vertical)
    - Card spacing in cover slide: gap-3 (12px)
    - Padding in content slides: 20px vertical, 38px horizontal
    - Margin between sections: mb-4 (16px) for definition, mb-2 (8px) for labels
    - Code block container padding: 5% on all sides
    - Code block internal padding: 12px

Generate a complete React component with:

- 1 banner slide
- 1 cover slide (all terms overview with grid layout)
- 12 content slides (one term per slide)
- Each content slide with: header (icon, title, subtitle), definition (33 words), code example
- Proper syntax highlighting in code blocks using react-code-blocks with multicolored theme
- All decorative elements (blurred circles on banner only)
- Print styles configured
- Fira Code font properly applied to all code elements
- Lucide React icons for all icons
- Pure white background for cover slide
- No scrolling - content fits or slides expand
