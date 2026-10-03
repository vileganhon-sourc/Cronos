---
version: 1.0.0
name: Cronos Dark Theme
description: Design tokens and UI rationale for Cronos Study Cycle and Learning Control application.
colors:
  background-default: "#0B0914"
  background-card: "#151221"
  background-elevated: "#1B172B"
  background-subtle: "#221C35"
  border-default: "#26203B"
  border-hover: "#3B325A"
  primary: "#8B5CF6"
  primary-hover: "#7C3AED"
  primary-light: "#A78BFA"
  primary-muted: "rgba(139, 92, 246, 0.15)"
  success: "#10B981"
  success-hover: "#059669"
  success-muted: "rgba(16, 185, 129, 0.15)"
  warning: "#F59E0B"
  warning-muted: "rgba(245, 158, 11, 0.15)"
  danger: "#EF4444"
  danger-muted: "rgba(239, 68, 68, 0.15)"
  text-primary: "#F8FAFC"
  text-secondary: "#94A3B8"
  text-muted: "#64748B"
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
  xl: "18px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
---

# Cronos Design Specification

## Overview
Cronos is a focused, high-performance study management platform for competitive examinations. The visual identity relies on a deep-space dark palette (`#0B0914`) paired with rich violet accents, crisp emerald feedback for learning retention, and high contrast typography.

## Colors
- **Surface**: `#0B0914` for app canvas, `#151221` for structural cards, `#1B172B` for elevated modal and popover surfaces.
- **Borders**: `#26203B` subtle borders to delineate panels without visual clutter, brightening to `#3B325A` on hover.
- **Accent & Primary**: `#8B5CF6` (violet) for focused states, progress accents, and primary actions.
- **Retention & Success**: `#10B981` (emerald) for retention rates above threshold and confirmed achievements.
- **Alert & Attention**: `#F59E0B` (amber) for intermediate warnings and `#EF4444` (rose/red) for deletion and low retention alerts.

## Typography
- Inter / System Sans font stack.
- Numerical statistics and counters display high-weight bold or semi-bold glyphs for immediate readability.
- Clear typographic hierarchy from uppercase micro-labels (`text-[10px] uppercase tracking-wider`) to prominent section headings (`text-2xl font-extrabold`).

## Layout
- Desktop: Max-width 7xl containers, with dual-column asymmetric layouts where action forms sit beside summary metrics and history streams.
- Mobile: Bottom fixed navigation bar, touch-friendly hit areas (minimum 44x44px), scrollable filter chips.

## Components
- **Card**: Rounded-2xl with border-border/80, background-card, subtle inner ring glow on focus.
- **Input / Select**: Rounded-xl, background-elevated/80, crisp border with primary ring on focus.
- **Retention Badge**: Semantically tinted pill indicating retention percentage (`<60%` rose, `60-79%` amber, `>=80%` emerald).
