# Kolam AI Studio - Design System Guide

## 🎨 Color Palette

### Primary Colors
```
Purple:   #9333ea (purple-600)
Fuchsia:  #d946ef (fuchsia-600)
Pink:     #ec4899 (pink-600)
```

### Gradient Combinations
```css
/* Hero & CTA Gradients */
from-purple-600 via-fuchsia-600 to-pink-600

/* Feature Card Gradients */
Blue-Cyan:      from-blue-500 to-cyan-500
Purple-Pink:    from-purple-500 to-pink-500
Green-Emerald:  from-green-500 to-emerald-500
Orange-Red:     from-orange-500 to-red-500
Indigo-Purple:  from-indigo-500 to-purple-500
Teal-Cyan:      from-teal-500 to-cyan-500
Yellow-Orange:  from-yellow-500 to-orange-500
```

### Background Colors
```css
/* Light Theme */
Main Background:    bg-gradient-to-br from-gray-50 via-purple-50/30 to-pink-50/30
Card Background:    bg-white
Hover Background:   bg-gray-50

/* Dark Theme (Sidebar) */
Sidebar Background: bg-gradient-to-b from-gray-900 via-purple-900 to-fuchsia-900
```

### Text Colors
```
Primary Text:   text-gray-800
Secondary Text: text-gray-600
Muted Text:     text-gray-500
Light Text:     text-gray-400
White Text:     text-white
Purple Text:    text-purple-600
```

---

## 📐 Spacing System

### Padding
```
Small:  p-3, p-4
Medium: p-5, p-6
Large:  p-8
```

### Gaps
```
Small:  gap-2, gap-3
Medium: gap-4, gap-5
Large:  gap-6, gap-8
```

### Margins
```
Small:  mb-4, mt-4
Medium: mb-6, mt-6
Large:  mb-8, mt-8
```

---

## 🔤 Typography

### Font Weights
```
Regular:    font-medium (500)
Semibold:   font-semibold (600)
Bold:       font-bold (700)
Extra Bold: font-black (900)
```

### Font Sizes
```
Display:    text-5xl (48px)
Heading 1:  text-4xl (36px)
Heading 2:  text-3xl (30px)
Heading 3:  text-2xl (24px)
Heading 4:  text-xl (20px)
Heading 5:  text-lg (18px)
Body:       text-base (16px)
Small:      text-sm (14px)
Tiny:       text-xs (12px)
```

### Usage Examples
```jsx
// Page Title
<h1 className="text-5xl font-black text-white">

// Section Title
<h2 className="text-2xl font-black text-gray-800">

// Card Title
<h3 className="text-lg font-black text-gray-800">

// Body Text
<p className="text-sm text-gray-600">

// Label
<span className="text-xs font-bold text-gray-500 uppercase">
```

---

## 🎯 Component Patterns

### Card Component
```jsx
<div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
  {/* Content */}
</div>
```

### Gradient Card
```jsx
<div className="bg-gradient-to-br from-purple-600 via-fuchsia-600 to-pink-600 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
  {/* Decorative Background */}
  <div className="absolute inset-0 opacity-10">
    <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl"></div>
  </div>
  
  {/* Content */}
  <div className="relative z-10">
    {/* Your content here */}
  </div>
</div>
```

### Icon Badge
```jsx
<div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
  <span className="material-symbols-outlined text-white text-2xl">icon_name</span>
</div>
```

### Button - Primary
```jsx
<button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white rounded-xl font-bold hover:shadow-lg transition-all hover:-translate-y-0.5 flex items-center gap-2">
  <span className="material-symbols-outlined">icon</span>
  Button Text
</button>
```

### Button - Secondary
```jsx
<button className="px-6 py-3 bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 rounded-xl font-bold hover:bg-white/20 transition-all flex items-center gap-2">
  <span className="material-symbols-outlined">icon</span>
  Button Text
</button>
```

### Stat Card
```jsx
<div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 shadow-lg border border-white hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group">
  {/* Hover Gradient */}
  <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-500 opacity-0 group-hover:opacity-5 transition-opacity duration-300"></div>
  
  <div className="relative z-10">
    {/* Icon Badge */}
    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg mb-3">
      <span className="material-symbols-outlined text-white text-2xl">analytics</span>
    </div>
    
    {/* Label */}
    <p className="text-gray-600 text-xs mb-1 font-bold uppercase tracking-wide">Label</p>
    
    {/* Value */}
    <p className="text-3xl font-black text-gray-800">Value</p>
  </div>
</div>
```

---

## 🎬 Animations

### Framer Motion - Fade In
```jsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.1 }}
>
  {/* Content */}
</motion.div>
```

### Framer Motion - Scale In
```jsx
<motion.div
  initial={{ opacity: 0, scale: 0.95 }}
  animate={{ opacity: 1, scale: 1 }}
  transition={{ delay: 0.1 }}
>
  {/* Content */}
</motion.div>
```

### Framer Motion - Slide In
```jsx
<motion.div
  initial={{ opacity: 0, x: 20 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ delay: 0.1 }}
>
  {/* Content */}
</motion.div>
```

### CSS Hover Effects
```css
/* Lift on Hover */
.hover-lift {
  transition: all 0.3s ease;
}
.hover-lift:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
}

/* Glow on Hover */
.hover:shadow-glow {
  box-shadow: 0 0 20px rgba(147, 51, 234, 0.5);
}
```

---

## 🎨 Border Radius

```
Small:  rounded-lg (8px)
Medium: rounded-xl (12px)
Large:  rounded-2xl (16px)
XLarge: rounded-3xl (24px)
Full:   rounded-full (9999px)
```

---

## 🌟 Shadows

```
Small:  shadow-sm
Medium: shadow-lg
Large:  shadow-2xl
Purple: shadow-purple (custom)
Pink:   shadow-pink (custom)
Glow:   shadow-glow (custom)
```

---

## 🎯 Icon Sizes

```
Small:  text-sm (14px)
Medium: text-lg (18px)
Large:  text-xl (20px)
XLarge: text-2xl (24px)
2XL:    text-3xl (30px)
3XL:    text-4xl (36px)
4XL:    text-5xl (48px)
```

---

## 📱 Responsive Breakpoints

```
sm:  640px  (Mobile landscape)
md:  768px  (Tablet)
lg:  1024px (Desktop)
xl:  1280px (Large desktop)
2xl: 1536px (Extra large)
```

### Usage Examples
```jsx
// Hide on mobile, show on desktop
<div className="hidden md:flex">

// 1 column on mobile, 2 on tablet, 3 on desktop
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

// Full width on mobile, max-width on desktop
<div className="w-full lg:max-w-md">
```

---

## 🎨 Glass Morphism

```jsx
// Light Glass
<div className="glass-card">
  {/* Content */}
</div>

// Dark Glass
<div className="glass-dark">
  {/* Content */}
</div>

// Custom Glass
<div className="bg-white/10 backdrop-blur-sm border border-white/20">
  {/* Content */}
</div>
```

---

## 🔔 Status Indicators

### Success
```jsx
<div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 border border-green-100 rounded-xl font-bold">
  <span className="material-symbols-outlined">check_circle</span>
  Success Message
</div>
```

### Info
```jsx
<div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 border border-blue-100 rounded-xl font-bold">
  <span className="material-symbols-outlined">info</span>
  Info Message
</div>
```

### Warning
```jsx
<div className="flex items-center gap-2 px-4 py-2 bg-orange-50 text-orange-600 border border-orange-100 rounded-xl font-bold">
  <span className="material-symbols-outlined">warning</span>
  Warning Message
</div>
```

### Error
```jsx
<div className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl font-bold">
  <span className="material-symbols-outlined">error</span>
  Error Message
</div>
```

---

## 🎯 Best Practices

### 1. Consistency
- Use the same gradient combinations across similar components
- Maintain consistent spacing throughout
- Use the same border radius for similar elements

### 2. Hierarchy
- Larger, bolder text for important information
- Use color and size to establish visual hierarchy
- Group related elements together

### 3. Accessibility
- Maintain high contrast ratios (4.5:1 for text)
- Provide focus states for interactive elements
- Use semantic HTML elements

### 4. Performance
- Use CSS transforms for animations (not position)
- Lazy load images and heavy components
- Minimize re-renders with proper React patterns

### 5. Responsiveness
- Mobile-first approach
- Test on multiple screen sizes
- Use flexible layouts (flexbox, grid)

---

## 🎨 Cultural Elements

### Kolam-Inspired Design
- **Symmetry**: Balanced layouts reflecting kolam patterns
- **Flow**: Smooth animations mimicking drawing motion
- **Colors**: Vibrant gradients inspired by kumkum and rangoli
- **Patterns**: Decorative blur effects representing kolam dots

---

## 📚 Component Library

### Quick Reference
```jsx
// Hero Banner
<div className="bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 rounded-3xl p-8 shadow-2xl">

// Feature Card
<div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-2xl transition-all hover:-translate-y-1">

// Stat Card
<div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 shadow-lg">

// Icon Badge
<div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">

// Primary Button
<button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white rounded-xl font-bold hover:shadow-lg transition-all">

// Input Field
<input className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500">
```

---

## 🎉 Tips for Extending

1. **New Feature Cards**: Use existing gradient combinations
2. **New Pages**: Follow Dashboard layout structure
3. **New Components**: Maintain consistent spacing and typography
4. **New Animations**: Use Framer Motion for consistency
5. **New Colors**: Extend from existing palette

---

This design system ensures consistency, professionalism, and cultural relevance across the entire Kolam AI Studio platform.
