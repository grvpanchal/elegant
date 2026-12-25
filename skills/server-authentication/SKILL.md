---
name: server-authentication
description: Authentication patterns — JWT access+refresh token flows, httpOnly-cookie storage, axios refresh interceptors, auth context providers, and protected-route guards. Use when building login/logout, handling 401 retry loops, choosing secure token storage, or guarding routes that require a session.
when_to_use: Implementing login/logout and session bootstrap; wiring access/refresh-token refresh in API interceptors; deciding between memory, cookie, and localStorage token storage; protecting routes behind auth guards.
paths:
  - "**/auth/**/*.{js,ts}"
  - "**/*auth*.{js,ts}"
  - "**/login/**/*.{jsx,tsx}"
---

# Authentication

## What is Authentication?

Authentication proves who is making a request. Authorisation decides what that person may do to a given record. Both answers belong to the server; code in the browser only shows them.

## Key Principles

1. **Token Only When Needed**: A frontend and backend on one domain can use a cookie session (see **server-session**). Use access tokens to call other APIs, and prefer to keep them on the server (RFC 10017).

2. **Access + Refresh Pattern**: Short-lived access tokens limit damage if stolen. Refresh tokens (httpOnly cookie) get new access tokens silently.

3. **Secure Storage**: JavaScript can't read an httpOnly cookie, though XSS can still send requests with it. Memory is lost on refresh, and injected code may still reach it.

4. **Authorise on the Server**: Every handler and server action calls `can(user, action, record)`. A hidden button, a route guard and Next.js `proxy.js` are conveniences.

## Best Practices

✅ **DO**:
- Store refresh token in httpOnly cookie
- Call other APIs from your own server where you can, so no token reaches the browser
- Keep an access token in memory when the browser must hold one
- Implement token refresh in axios interceptor
- Use HTTPS only (never HTTP for auth)
- Implement proper logout (clear tokens + optionally blacklist)
- Guard routes for comfort, and check permission again in every endpoint
- Sign in through OpenID Connect (authorization code + PKCE) or passkeys, with a maintained library
- Send the UI the answer (`record.can.delete`), not the rule (`user.role === "admin"`)

❌ **DON'T**:
- Store tokens in localStorage (XSS vulnerable)
- Use long-lived access tokens
- Forget CSRF protection with cookies
- Send tokens over HTTP
- Ignore token expiration handling
- Trust a decoded token: verify signature, algorithm, issuer, audience and expiry
- Write password hashing, token signing or an OAuth exchange by hand

## Code Patterns

### Auth Context Provider

```jsx
// AuthContext.js
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    authService.refresh()  // is there a session after a reload?
      .then(({ accessToken, user }) => { setAccessToken(accessToken); setUser(user); })
      .catch(() => {})     // no: stay signed out
      .finally(() => setLoading(false));
  }, []);
  
  const login = async (credentials) => {
    const { accessToken, user } = await authService.login(credentials);
    setAccessToken(accessToken);  // Memory storage
    setUser(user);
    // Refresh token set as httpOnly cookie by server
  };
  
  const logout = async () => {
    await authService.logout();
    setAccessToken(null);
    setUser(null);
  };
  
  const value = { user, accessToken, login, logout, loading, isAuthenticated: !!user };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
```

### Axios Interceptor for Token Refresh

```javascript
// apiClient.js
apiClient.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Cookie sent automatically. refresh() must share one in-flight promise
        const { accessToken } = await authService.refresh();
        setAccessToken(accessToken);
        
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed - logout user
        logout();
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);
```

### Protected Route

```jsx
// ProtectedRoute.jsx: for comfort only, the API must check again
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  
  if (loading) return <LoadingSpinner />;
  
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  return children;
};

// Usage
<Route path="/dashboard" element={
  <ProtectedRoute>
    <Dashboard />
  </ProtectedRoute>
} />
```

## Token Storage Comparison

| Storage | XSS Safe | CSRF Safe | Persists | Recommendation |
|---------|----------|-----------|----------|----------------|
| Memory | ⚠️ harder to read | ✅ | ❌ | Access token |
| httpOnly Cookie | ✅ | ❌ | ✅ | Refresh token |
| localStorage | ❌ | ✅ | ✅ | Avoid |

## Related Terminologies

- **API** (Server) - Auth tokens in API requests
- **Router** (Server) - Protected routes
- **Store** (State) - Auth state management
- **Middleware** (State) - Auth actions/async

## Quality Gates

- [ ] Access token in memory, or kept on the server
- [ ] Refresh token in httpOnly cookie
- [ ] Token refresh in interceptor
- [ ] Protected routes implemented
- [ ] HTTPS only
- [ ] Proper logout flow
- [ ] Each protected endpoint: 401 with no session, 403 or 404 for another user, success for the owner
- [ ] Tokens verified (signature, issuer, audience, expiry), never only decoded

**Source**: `/docs/server/authentication.md`
