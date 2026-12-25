---
name: server-api
description: API service-layer patterns — axios/fetch client with interceptors, domain-scoped service objects (UserService, ProductService), auth-token refresh, request cancellation, and error normalisation. Use when adding or reviewing HTTP call sites, organising services under api/ or services/, or centralising cross-cutting request concerns.
when_to_use: Creating or refactoring API clients and service modules; adding auth-refresh or error interceptors; replacing scattered fetch/axios calls with a typed service layer; wiring AbortController cancellation.
paths:
  - "**/api/**/*.{js,ts}"
  - "**/utils/api*.{js,ts}"
  - "**/*.service.ts"
  - "**/services/**/*.{js,ts}"
  - "**/*Service*.{js,ts}"
  - "**/*Api*.{js,ts}"
---

# API

## What is an API Service?

API services are the centralized layer for all server communication—axios/fetch wrappers with interceptors for authentication, error handling, and request/response transformation. They eliminate scattered fetch calls.

## Key Principles

1. **Centralized HTTP Client**: Configure base URL, timeout, headers, interceptors once. All service methods inherit this configuration.

2. **Service Layer Pattern**: Create domain-specific services (UserService, ProductService) that abstract HTTP details into typed, callable methods.

3. **Interceptors for Cross-Cutting Concerns**: Request interceptors add auth headers; response interceptors handle 401 refresh, error normalization. In a `fetch` wrapper such as the templates' `src/utils/api.js`, the same work is a few lines in `fetchApi`.

4. **Two Shapes**: Server field names stop at one mapper per direction (`mapTodoData`). When the schema or a real answer is missing, ask for it. Do not guess names.

## Best Practices

✅ **DO**:
- Create base axios/fetch client with interceptors
- Organize services by domain (UserService, ProductService)
- Type all request/response interfaces
- Handle token refresh in response interceptor
- Throw one error type with the status and the server's error body
- Accept a `signal` in read endpoints, so outdated reads can be aborted

❌ **DON'T**:
- Scatter raw fetch() calls throughout components
- Handle auth headers in every request manually
- Ignore error handling (show user-friendly messages)
- Store tokens in easily-accessible localStorage (use httpOnly cookies)
- Catch an error in a service to return `[]` or `null`
- Retry POST or PATCH automatically, or retry in two layers

## Code Patterns

### Base Client with Interceptors

```javascript
// apiClient.js
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api', // public: never a secret
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor - add auth
apiClient.interceptors.request.use(config => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle 401
apiClient.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401 && !error.config.retried) {
      await refreshToken(); // one shared promise, sent without this client
      return apiClient.request({ ...error.config, retried: true });
    }
    return Promise.reject(normalizeError(error));
  }
);

export default apiClient;
```

### Service Layer

```javascript
// UserService.js
import apiClient from './apiClient';

const UserService = {
  getUser: (id) => apiClient.get(`/users/${id}`),
  getUsers: (params) => apiClient.get('/users', { params }),
  createUser: (data) => apiClient.post('/users', data),
  updateUser: (id, data) => apiClient.patch(`/users/${id}`, data),
  deleteUser: (id) => apiClient.delete(`/users/${id}`)
};

export default UserService;
```

### Usage in Components

```jsx
// Never call a service here: dispatch, and let an operation call it
const UserListContainer = () => {
  const dispatch = useDispatch();
  const users = useSelector(getUsers);

  useEffect(() => {
    dispatch(readUsers());
  }, [dispatch]);

  return <UserList users={users} />;
};
```

## Related Terminologies

- **Ajax** (State) - Async data fetching operations
- **Authentication** (Server) - Token management in interceptors
- **Store** (State) - API results often stored in state
- **Middleware** (State) - API calls triggered via middleware

## Quality Gates

- [ ] Centralized HTTP client with interceptors
- [ ] Services organized by domain
- [ ] Error handling consistent
- [ ] Auth token refresh handled
- [ ] Request/response typed
- [ ] Outdated reads can be aborted, writes are left to finish
- [ ] A server-only field name is found in one source file per resource (grep)
- [ ] Fixtures are recorded answers, and a renamed field makes the mapper throw
- [ ] A create is sent once when no answer comes

**Source**: `/docs/server/api.md`
