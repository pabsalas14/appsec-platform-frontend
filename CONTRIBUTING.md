# Contributing to AppSec Platform Frontend

Thank you for your interest in contributing to the AppSec Platform Frontend! This document provides guidelines and instructions for contributing.

## Code of Conduct

Please be respectful and constructive in all interactions.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/appsec-platform-frontend.git`
3. Create a feature branch: `git checkout -b feature/your-feature-name`
4. Follow the setup instructions in [README.md](README.md)

## Development Workflow

### Before Starting

1. Ensure you have Node.js 20+ installed
2. Install dependencies: `npm install`
3. Set up `.env.local` from `.env.example`
4. Ensure backend is running: `http://localhost:8000`
5. Start dev server: `npm run dev`

### Code Style & Quality

We use **ESLint** and **TypeScript** for code quality:

```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# TypeScript check
npm run typecheck

# Full check (lint + type check)
npm run lint && npm run typecheck
```

All code must pass these checks before submission.

### Testing Requirements

All components and hooks must include tests:

```bash
# Run unit tests
npm run test

# Run tests once
npm run test:run

# Run with coverage
npm run test:coverage

# Run specific test
npm run test src/components/MyComponent.test.tsx
```

Minimum coverage: 80% for new code

### Component Guidelines

#### File Structure
```
src/components/modules/MyComponent/
├── MyComponent.tsx       # Main component
├── MyComponent.test.tsx  # Unit tests
├── MyComponent.stories.tsx # Storybook stories (optional)
├── types.ts             # Local types
└── index.ts             # Exports
```

#### Component Template
```typescript
import React from 'react';
import { cn } from '@/lib/utils';

interface MyComponentProps {
  className?: string;
  // ... other props
}

export const MyComponent: React.FC<MyComponentProps> = ({
  className,
  // ... destructure props
}) => {
  return (
    <div className={cn('...', className)}>
      {/* component content */}
    </div>
  );
};
```

### Styling

- Use **Tailwind CSS** for styling
- Use `cn()` utility for conditional classes
- Keep components responsive (mobile-first)
- Follow existing design patterns
- Support dark mode

Example:
```typescript
<div className={cn(
  'rounded-lg border bg-white p-4',
  'dark:bg-slate-950 dark:border-slate-800',
  'hover:shadow-md transition-shadow',
  className
)}>
```

### TypeScript

- Always add type definitions
- Use interfaces for component props
- Use types for complex objects
- Avoid `any` unless absolutely necessary
- Generate API types: `npm run types:gen`

### Hooks

#### Custom Hooks Location
```
src/hooks/
├── useMyHook.ts
├── useMyHook.test.ts
└── index.ts
```

#### Hook Template
```typescript
import { useState, useCallback } from 'react';

export const useMyHook = (initialValue: string) => {
  const [value, setValue] = useState(initialValue);

  const update = useCallback((newValue: string) => {
    setValue(newValue);
  }, []);

  return { value, update };
};
```

### API Integration

Use the API service layer:

```typescript
import { api } from '@/services/api';
import { useQuery } from '@tanstack/react-query';

export const MyComponent = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['vulnerabilities'],
    queryFn: () => api.vulnerabilities.list(),
  });

  // ... rest of component
};
```

### Forms

Use React Hook Form + Zod validation:

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  name: z.string().min(1, 'Required'),
  email: z.string().email(),
});

export const MyForm = () => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* form fields */}
    </form>
  );
};
```

### Commit Messages

Follow conventional commits format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

Examples:
- `feat(dashboards): add vulnerability trend chart`
- `fix(auth): correct token refresh logic`
- `docs(components): update Button component docs`

### Pull Request Process

1. Ensure your branch is up-to-date with `main`
2. Run all checks: `npm run lint && npm run typecheck && npm run test:run`
3. Push your feature branch
4. Create a Pull Request with:
   - Clear description of changes
   - Link to related issues
   - Screenshots of UI changes
   - Test results
5. Address review comments
6. Ensure CI/CD passes

## What to Include

### For Feature Additions
- Component implementation
- Unit tests with >80% coverage
- Storybook stories (optional)
- TypeScript types
- Documentation updates

### For Bug Fixes
- Problem description
- Minimal reproducible example
- Fix implementation
- Test case for the bug

### For Refactoring
- Justification for changes
- Impact analysis
- Test results
- Performance measurements

## Documentation

- Add JSDoc comments to functions/components
- Update relevant markdown files
- Include usage examples
- Keep README.md current
- Document new environment variables

### JSDoc Template
```typescript
/**
 * Brief description of what the component does.
 *
 * @example
 * ```tsx
 * <MyComponent prop1="value" />
 * ```
 *
 * @param props - Component props
 * @returns Rendered component
 */
```

## Performance Guidelines

- Use `React.memo` for expensive components
- Implement code splitting for large pages
- Lazy load components when appropriate
- Use `useCallback` for event handlers
- Optimize images with Next.js Image component
- Monitor bundle size with `npm run build`

## Accessibility (a11y)

- Use semantic HTML
- Add ARIA labels where needed
- Ensure keyboard navigation support
- Test with screen readers
- Maintain color contrast ratios
- Support focus indicators

## Testing Best Practices

### Unit Tests
```typescript
import { render, screen } from '@testing-library/react';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Expected text')).toBeInTheDocument();
  });
});
```

### E2E Tests
- Located in `e2e/` directory
- Use Playwright
- Test critical user flows
- Run: `npm run test:e2e`

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Android)

## Questions?

Open an issue or contact the development team.

Thank you for contributing!
