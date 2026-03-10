# Skills.sh Integration Guide

This project is annotated with **Skills.sh** suggestions throughout the codebase.
Use the commands below to enhance, modularize, test, and optimize the project locally.

## Installation

```bash
npm install -g skills-sh
# or with npx (no install needed)
npx skills-sh --version
```

---

## Available Commands

### 1. Create New Components

```bash
# Create a new React component with Tailwind styling
skills create-component --name ArticleCard --framework react --style tailwind

# Create the GlobalCoverageMap component (optional visualization)
skills create-component --name GlobalCoverageMap --framework react --style tailwind

# Create a Timeline component for article history
skills create-component --name ArticleTimeline --framework react --style tailwind

# Create a BiasChart (Recharts-based)
skills create-component --name BiasChart --framework react --style tailwind
```

### 2. Modularize the AI Pipeline

```bash
# Analyze and suggest modularization for the AI pipeline
skills modularize --dir src/ai_pipeline

# Modularize Supabase integration
skills modularize --dir src/supabase_integration

# Modularize utility functions
skills modularize --dir src/utils
```

### 3. Add Unit Tests

```bash
# Auto-generate unit tests for all utility functions
skills add-tests --dir src/utils

# Generate tests for the AI pipeline modules
skills add-tests --dir src/ai_pipeline

# Generate tests for Supabase integration
skills add-tests --dir src/supabase_integration

# Generate tests for API routes
skills add-tests --dir src/app/api
```

### 4. Optimize Performance

```bash
# Analyze and optimize API routes
skills optimize --dir src/app/api

# Optimize AI pipeline modules
skills optimize --dir src/ai_pipeline

# Optimize utility functions
skills optimize --dir src/utils
```

### 5. Lint and Format

```bash
# Run linting across the project
skills lint --dir src

# Auto-fix lint issues
skills lint --fix --dir src
```

### 6. Refactor Code

```bash
# Refactor the bias analyzer for cleaner separation of concerns
skills refactor --file src/ai_pipeline/biasAnalyzer.ts

# Refactor the main page component into smaller sub-components
skills refactor --file src/app/page.tsx

# Refactor the report dashboard
skills refactor --file src/components/BiasReport.tsx
```

---

## Inline Annotations

Skills.sh annotations are embedded as JSDoc comments throughout the codebase.
Look for patterns like:

```typescript
// skills create-component --name ComponentName --framework react --style tailwind
// skills modularize --dir ai_pipeline
// skills add-tests --dir utils
// skills optimize --dir api
```

Run `skills scan --dir src` to list all annotations in the project.

---

## Workflow Example

```bash
# 1. Scan all skills annotations
skills scan --dir src

# 2. Create a new visualization component
skills create-component --name BiasRadarChart --framework react --style tailwind

# 3. Add tests for it
skills add-tests --file src/components/BiasRadarChart.tsx

# 4. Run tests
npm test

# 5. Optimize the component
skills optimize --file src/components/BiasRadarChart.tsx

# 6. Build and verify
npm run build
```

---

## Recommended Extensions

| Module | Skills.sh Command |
|--------|-------------------|
| Global Coverage Map | `skills create-component --name GlobalCoverageMap` |
| Article Timeline | `skills create-component --name ArticleTimeline` |
| Bias Radar Chart | `skills create-component --name BiasRadarChart` |
| Cloudflare Worker cache | `skills create-worker --name ArticleCache` |
| Redis rate limiter | `skills optimize --file src/utils/rateLimit.ts --target redis` |
| Admin dashboard | `skills create-component --name AdminDashboard --framework react` |
