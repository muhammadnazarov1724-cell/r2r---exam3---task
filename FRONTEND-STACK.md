# Frontend Stack: Task Management

Веб-клиент для `task-management-backend` (REST API, `/api/v1`).

Этот файл заменяет раздел **Recommended stack** в `FRONTEND-TASKS.md` (Vite, React Router, TanStack Query, Zustand, Axios). Список задач остаётся в силе, но пункты A0.1–A0.3 и B0.3 выполняются по правилам отсюда.

## 1. Стек

| Задача | Выбор | Версия (декабрь 2026) |
| --- | --- | --- |
| Framework, routing | **Next.js**, App Router | 16.x |
| UI | **React**, Server Components по умолчанию | 19.x |
| Язык | **TypeScript**, `strict` | версия из `create-next-app` |
| Чтение данных | встроенный **`fetch`** в Server Components | — |
| Изменение данных | **Server Actions** | — |
| Формы | **React Hook Form** + `@hookform/resolvers` | 7.x |
| Валидация | **Zod** | 4.x |
| Стили | Tailwind CSS (предложение, можно заменить) | 4.x |

**Не используем:** Axios, TanStack Query, SWR, Redux, Zustand, React Router. Если без одной из этих библиотек не обойтись, сначала обсуждаем в команде.

## 2. Главные правила

1. Компонент серверный, пока ему не нужны state, события или browser API. Только тогда добавляем `'use client'`, причём на самый маленький компонент.
2. Данные читаем в Server Components через `apiFetch`. `useEffect` для загрузки данных не используем.
3. Данные меняем только через Server Actions.
4. Браузер не обращается к API напрямую. Исключение: загрузка файлов по presigned URL.
5. Токены хранятся только в `httpOnly` cookies. Не в `localStorage` и не в props клиентских компонентов.
6. Одна Zod-схема работает и в форме, и в Server Action. Проверка в браузере нужна для удобства, проверка на сервере обязательна.
7. Фильтры, сортировка и `cursor` живут в URL (`searchParams`).

```text
Чтение:    Браузер → Server Component → apiFetch → API
Изменение: RHF + Zod → Server Action (Zod ещё раз) → apiFetch → API → revalidatePath
```

## 3. Установка

Нужен Node.js 20.19+ или 22.13+ (как для бэкенда).

```bash
npx create-next-app@latest task-management-frontend --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd task-management-frontend
npm install react-hook-form @hookform/resolvers zod server-only
```

Бэкенд занимает порт 3000, поэтому фронтенд запускаем на 3001:

```bash
npm run dev -- -p 3001
```

`.env.local` фронтенда:

```env
API_URL=http://localhost:3000/api/v1
```

Префикс `NEXT_PUBLIC_` не нужен: адрес API используется только на сервере.

В `.env` **бэкенда** нужно поменять адрес, иначе ссылки в приглашениях будут вести на порт 5173:

```env
FRONTEND_URL=http://localhost:3001
```

## 4. Структура

```text
src/
  app/
    (auth)/login/page.tsx
    (auth)/register/page.tsx
    invites/[token]/page.tsx          # публичная страница, путь задан бэкендом
    workspaces/
      page.tsx
      [workspaceSlug]/projects/
        page.tsx
        loading.tsx                   # skeleton, обязателен
        error.tsx                     # 'use client'
        [projectId]/issues/page.tsx
  features/                           # auth, projects, issues, ...
    projects/
      schema.ts                       # Zod-схемы и типы
      queries.ts                      # чтение (server-only)
      actions.ts                      # Server Actions
      components/
  components/ui/                      # Button, Input, Modal, ...
  lib/
    api.ts
    session.ts
  proxy.ts                            # защита страниц и refresh токена
```

`proxy.ts` — это бывший `middleware.ts`: в Next.js 16 файл переименовали.

## 5. Сессия

Бэкенд возвращает `access_token` (15 минут) и `refresh_token` (7 дней). Каждый refresh token **одноразовый**: после `/auth/refresh` нужно сохранить оба новых токена.

`src/lib/session.ts`

```ts
export const ACCESS_COOKIE = 'access_token';
export const REFRESH_COOKIE = 'refresh_token';

const base = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
} as const;

// Cookie живёт на минуту меньше, чем JWT_ACCESS_TTL (15m) на бэкенде.
export const accessCookie = { ...base, maxAge: 14 * 60 };
// Совпадает с JWT_REFRESH_TTL (7d).
export const refreshCookie = { ...base, maxAge: 7 * 24 * 60 * 60 };
```

Если на бэкенде меняются `JWT_ACCESS_TTL` или `JWT_REFRESH_TTL`, меняем и эти значения.

Server Component не может записывать cookies, поэтому токен обновляется в `proxy.ts`, до рендера страницы.

`src/proxy.ts`

```ts
import { NextResponse, type NextRequest } from 'next/server';
import { ACCESS_COOKIE, REFRESH_COOKIE, accessCookie, refreshCookie } from '@/lib/session';

function toLogin(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/login', request.url));
  response.cookies.delete(ACCESS_COOKIE);
  response.cookies.delete(REFRESH_COOKIE);
  return response;
}

export async function proxy(request: NextRequest) {
  if (request.cookies.has(ACCESS_COOKIE)) return NextResponse.next();

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return toLogin(request);

  const headers = new Headers({ 'Content-Type': 'application/json' });
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) headers.set('X-Forwarded-For', forwardedFor);

  const res = await fetch(`${process.env.API_URL}/auth/refresh`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ refresh_token: refreshToken }),
    cache: 'no-store',
  }).catch(() => null);

  if (res?.status === 401) return toLogin(request);
  // API недоступен или вернул 429: сессию не удаляем.
  if (!res?.ok) return new NextResponse('Service unavailable', { status: 503 });

  const tokens = (await res.json()) as { access_token: string; refresh_token: string };

  // Новый токен нужен и текущему рендеру, и браузеру.
  request.cookies.set(ACCESS_COOKIE, tokens.access_token);
  request.cookies.set(REFRESH_COOKIE, tokens.refresh_token);
  const response = NextResponse.next({ request: { headers: new Headers(request.headers) } });
  response.cookies.set(ACCESS_COOKIE, tokens.access_token, accessCookie);
  response.cookies.set(REFRESH_COOKIE, tokens.refresh_token, refreshCookie);
  return response;
}

export const config = {
  // Сюда добавляем все закрытые разделы.
  matcher: ['/workspaces/:path*', '/profile/:path*'],
};
```

**Известное ограничение.** Если две вкладки обновят токен одновременно, вторая получит 401 и попадёт на `/login`. Полностью это решается на бэкенде: короткий период, когда старый refresh token ещё принимается.

## 6. HTTP-клиент

Все запросы страниц и Server Actions идут через одну функцию. Она добавляет токен, разбирает ошибки и проверяет ответ через Zod.

`src/lib/api.ts`

```ts
import 'server-only';
import { cookies, headers } from 'next/headers';
import { z } from 'zod';
import { ACCESS_COOKIE } from '@/lib/session';

const errorSchema = z.object({
  error: z.object({ code: z.string(), message: z.string(), details: z.unknown().optional() }),
});

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
}

export async function apiFetch<T extends z.ZodType>(
  path: string,
  schema: T,
  { method = 'GET', body }: ApiOptions = {},
): Promise<z.infer<T>> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  const forwardedFor = (await headers()).get('x-forwarded-for');

  const res = await fetch(`${process.env.API_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(forwardedFor && { 'X-Forwarded-For': forwardedFor }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
  });

  // 204 No Content: передаём схему z.undefined()
  const json: unknown = res.status === 204 ? undefined : await res.json().catch(() => null);

  if (!res.ok) {
    const parsed = errorSchema.safeParse(json);
    throw parsed.success
      ? new ApiError(res.status, parsed.data.error.code, parsed.data.error.message)
      : new ApiError(res.status, 'UNKNOWN', 'Сервер вернул неизвестную ошибку');
  }

  return schema.parse(json);
}
```

**Кеш.** Данные зависят от пользователя, поэтому везде `cache: 'no-store'`. Общий кеш для них не включаем: один пользователь может увидеть данные другого.

**Rate limit.** Бэкенд считает запросы по IP: 300 в минуту, а для login, register и refresh — 10. Все запросы идут с сервера Next.js, поэтому без `X-Forwarded-For` пользователи делят один лимит. В production этот заголовок должен перезаписывать ваш reverse proxy, иначе его можно подделать.

## 7. Чтение данных

`src/features/projects/schema.ts`

```ts
import { z } from 'zod';

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  identifier: z.string(),
  description: z.string().nullable(),
  is_archived: z.boolean(),
});

// Правила совпадают с CreateProjectBodySchema на бэкенде.
export const createProjectSchema = z.object({
  name: z.string().trim().min(1, 'Введите название').max(100, 'Не больше 100 символов'),
  identifier: z
    .string()
    .min(1, 'Введите код')
    .max(10, 'Не больше 10 символов')
    .regex(/^[A-Z0-9]+$/, 'Только заглавные латинские буквы и цифры'),
});

export type Project = z.infer<typeof projectSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
```

`src/features/projects/queries.ts`

```ts
import 'server-only';
import { z } from 'zod';
import { apiFetch } from '@/lib/api';
import { projectSchema } from './schema';

export function getProjects(workspaceSlug: string) {
  return apiFetch(
    `/workspaces/${encodeURIComponent(workspaceSlug)}/projects`,
    z.array(projectSchema),
  );
}
```

`src/app/workspaces/[workspaceSlug]/projects/page.tsx`

```tsx
import { CreateProjectForm } from '@/features/projects/components/create-project-form';
import { getProjects } from '@/features/projects/queries';

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const projects = await getProjects(workspaceSlug);

  return (
    <main>
      <h1>Проекты</h1>
      <CreateProjectForm workspaceSlug={workspaceSlug} />
      {projects.length === 0 ? (
        <p>Проектов пока нет</p>
      ) : (
        <ul>
          {projects.map((project) => (
            <li key={project.id}>
              {project.identifier}: {project.name}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
```

`src/app/workspaces/[workspaceSlug]/projects/loading.tsx`

```tsx
export default function Loading() {
  return <p aria-busy="true">Загрузка…</p>;
}
```

- **`loading.tsx` обязателен** для каждой страницы с данными (или `<Suspense>` вокруг компонента с запросом). `create-next-app` включает режим Cache Components, и без этого `npm run build` завершится ошибкой.
- В `layout.tsx` данные загружаем только в отдельном компоненте внутри `<Suspense>`: `loading.tsx` того же уровня layout не покрывает.
- `params` и `searchParams` в Next.js 16 — это Promise, их нужно ждать через `await`.
- Независимые запросы запускаем вместе через `Promise.all`.
- Ошибки показываем через `error.tsx`.

## 8. Формы: RHF + Zod + Server Action

`src/features/projects/actions.ts`

```ts
'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, apiFetch } from '@/lib/api';
import { createProjectSchema, projectSchema, type CreateProjectInput } from './schema';

export type ActionResult = { ok: true } | { ok: false; message: string };

export async function createProject(
  workspaceSlug: string,
  input: CreateProjectInput,
): Promise<ActionResult> {
  const parsed = createProjectSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: 'Проверьте поля формы' };

  const slug = encodeURIComponent(workspaceSlug);
  try {
    await apiFetch(`/workspaces/${slug}/projects`, projectSchema, {
      method: 'POST',
      body: parsed.data,
    });
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, message: error.message };
    throw error;
  }

  revalidatePath(`/workspaces/${slug}/projects`);
  return { ok: true };
}
```

`src/features/projects/components/create-project-form.tsx`

```tsx
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { createProject } from '../actions';
import { createProjectSchema, type CreateProjectInput } from '../schema';

export function CreateProjectForm({ workspaceSlug }: { workspaceSlug: string }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: '', identifier: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    const result = await createProject(workspaceSlug, values);
    if (result.ok) reset();
    else setError('root', { message: result.message });
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor="name">Название</label>
      <input id="name" aria-invalid={!!errors.name} {...register('name')} />
      {errors.name && <p role="alert">{errors.name.message}</p>}

      <label htmlFor="identifier">Код проекта</label>
      <input id="identifier" aria-invalid={!!errors.identifier} {...register('identifier')} />
      {errors.identifier && <p role="alert">{errors.identifier.message}</p>}

      {errors.root && <p role="alert">{errors.root.message}</p>}
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Создаём…' : 'Создать'}
      </button>
    </form>
  );
}
```

### Вход

Форма входа строится так же. После `{ ok: true }` она вызывает `router.replace('/workspaces')`.

`src/features/auth/actions.ts`

```ts
'use server';

import { cookies } from 'next/headers';
import { z } from 'zod';
import { ApiError, apiFetch } from '@/lib/api';
import { ACCESS_COOKIE, REFRESH_COOKIE, accessCookie, refreshCookie } from '@/lib/session';
import { loginSchema, type LoginInput } from './schema';

const tokensSchema = z.object({ access_token: z.string(), refresh_token: z.string() });

export async function login(
  input: LoginInput,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: 'Проверьте email и пароль' };

  try {
    const tokens = await apiFetch('/auth/login', tokensSchema, {
      method: 'POST',
      body: parsed.data,
    });
    const store = await cookies();
    store.set(ACCESS_COOKIE, tokens.access_token, accessCookie);
    store.set(REFRESH_COOKIE, tokens.refresh_token, refreshCookie);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, message: error.message };
    throw error;
  }
}
```

`src/features/auth/schema.ts`

```ts
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email('Неверный email'),
  password: z.string().min(1, 'Введите пароль'),
});

export type LoginInput = z.infer<typeof loginSchema>;
```

## 9. Особенности API

| Тема | Что учесть |
| --- | --- |
| Ошибки | Формат `{ error: { code, message, details } }`. Тексты на английском, для UI переводим по `code` |
| Даты | `due_date` и `start_date` ожидают ISO datetime. Значение из `<input type="date">` нужно преобразовать |
| Issues | Список приходит как `{ data, next_cursor }`, а с `group_by` как `{ group_by, groups }`. Нужны две схемы |
| Пагинация | `cursor` + `limit` (максимум 100, по умолчанию 50) |
| Регистрация | Поля `email`, `password` (от 8 символов), `display_name` |
| Смена пароля | Отзывает все refresh tokens. После неё отправляем пользователя на вход |
| Выход | `POST /auth/logout` с `refresh_token`, затем удаляем обе cookies |
| Zod | На бэкенде версия 3, на фронтенде 4. Схемы не копируем вслепую: например, `z.string().email()` теперь пишется `z.email()` |

Полный список endpoints: http://localhost:3000/docs

## 10. Проверка перед pull request

- [ ] `npm run lint` и `npm run build` проходят
- [ ] `'use client'` стоит только там, где он нужен
- [ ] Server Action проверяет входные данные через Zod
- [ ] После изменения данных вызван `revalidatePath`
- [ ] Новый закрытый раздел добавлен в `matcher` в `proxy.ts`
- [ ] Есть `loading.tsx`, `error.tsx` и состояние пустого списка
