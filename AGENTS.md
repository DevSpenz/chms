# AGENTS.md - Church Management System (CHMS)

A Church Management System built with Next.js 16, React 19, TypeScript, Prisma, Tailwind CSS, and Bun. Uses Zustand for state management.

---

## Commands

```bash
bun run dev          # Start dev server (http://localhost:3000)
bun run build        # Production build (standalone mode)
bun run start        # Start production server
bun run lint         # Run ESLint
bun run db:push      # Push Prisma schema to database
bun run db:generate  # Generate Prisma client
bun run db:migrate   # Run migrations
bun run db:reset     # Reset database (WARNING: loses data)
```

**No test framework configured.** If adding tests, use Vitest + React Testing Library.

---

## Code Style Guidelines

### File Organization
- Use `@/*` path alias (e.g., `@/components`, `@/lib`)
- Components: `src/components/ui/` (shadcn) or `src/components/shared/`
- API routes: `src/app/api/[resource]/route.ts`
- Pages: `src/app/[module]/page.tsx`

### Import Order
1. React/Next imports (`useState`, `useRouter`)
2. External libs (`zod`, `clsx`, `cn`)
3. Internal `@/` imports (`@/store`, `@/lib/api`, `@/components/*`)

### Components
- Use **named exports**: `export function ComponentName()`
- PascalCase for component names
- Add `'use client'` for client components
- Use interfaces for props (not inline types)

```typescript
'use client'
import { useState } from 'react'
import { cn } from '@/lib/utils'

interface Props { title: string; className?: string }
export function MyComponent({ title, className }: Props) {
  const [state, setState] = useState(false)
  return <div className={cn('base', className)}>{title}</div>
}
```

### TypeScript
- **interfaces** for object shapes, **type** for unions/primitives
- Enable `strict` mode; avoid `any`; use `unknown` then narrow
- Use generics: `type ApiResponse<T> = { success: true; data: T } | { success: false; error: string }`

### Naming
| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `PageHeader` |
| Functions/vars | camelCase | `fetchApi`, `isLoading` |
| Constants | UPPER_SNAKE | `MAX_FILE_SIZE` |
| Types | PascalCase | `User`, `ApiResponse` |
| Files | kebab-case | `app-layout.tsx` |

### CSS/Tailwind
- Use `cn()` from `@/lib/utils` to merge classes
- Use CSS variables: `hsl(var(--primary))`
- Prefer utility classes over custom CSS

### API Routes
- Use `NextRequest`/`NextResponse` from `next/server`
- Wrap in try/catch, log errors with `console.error`
- Return: `{ success: true, data: ... }` or `{ error: 'message' }`

```typescript
export async function GET() {
  try {
    const data = await db.entity.findMany()
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Fetch error:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
```

### State (Zustand)
- Stores in `src/store/index.ts`
- Define state interfaces explicitly

```typescript
interface AuthState { user: User | null; login: (u: User) => void }
export const useAuthStore = create<AuthState>()(
  persist((set) => ({
    user: null, login: (user) => set({ user }),
  }), { name: 'auth-storage' })
)
```

### Error Handling
- Always use try/catch for async
- Log errors: `console.error('Context:', error)`
- Handle null/undefined, empty arrays
- Use Zod for form validation

### Database (Prisma)
- Use singleton from `@/lib/db`
- Use `include` for relations, `select` for specific fields
- Handle errors in try/catch

### Forms
- React Hook Form + Zod resolvers
- shadcn/ui Form components
- Show validation errors inline

### ESLint
- No `console.log` (use `console.error`)
- Prefer `const` over `let`
- Always handle async errors
- No hardcoded secrets

---

## Project Structure
```
src/
├── app/              # Next.js App Router
│   ├── api/          # API routes
│   └── [module]/     # Page routes
├── components/ui/    # shadcn components
├── components/shared/ # App components
├── hooks/            # Custom hooks
├── lib/              # Utilities (db, api, utils)
├── store/            # Zustand stores
├── types/            # TypeScript types
└── styles/           # Global styles
```

---

## Common Patterns

**Data fetching:**
```typescript
'use client'
import { useEffect, useState } from 'react'
export function List() {
  const [data, setData] = useState<Type[]>([])
  useEffect(() => { api.list().then(r => r.data && setData(r.data)) }, [])
  return <div>{data.length} items</div>
}
```

**New API route:** `src/app/api/[resource]/route.ts` → export GET/POST/PUT/DELETE → return `{ success: true }` or `{ error }`

**New UI component:** Run `npx shadcn@latest add [component]` or copy existing pattern → export from `src/components/shared/index.ts`