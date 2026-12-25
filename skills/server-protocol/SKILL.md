---
name: server-protocol
description: Protocol guidance — choosing HTTP, Server-Sent Events or WebSocket, what methods and `Cache-Control` promise, mandatory HTTPS, HSTS, security headers (CSP, `frame-ancestors`), and certificates (Let's Encrypt, mkcert for dev). Use when adding live updates, fixing stale data after a reload, hardening a deployment, or setting up trusted local-dev certificates.
when_to_use: Picking a transport for live data; setting cache headers for HTML, hashed files and user data; setting up HTTPS in production or local dev (mkcert, Vite https); configuring HSTS and security headers; choosing a cert type (DV/OV/EV) or automating renewal; eliminating mixed-content warnings.
paths:
  - "**/server/**/*.{js,ts}"
  - "**/*ssl*.{js,ts}"
  - "**/*https*.{js,ts}"
---

# Protocol

## What is Protocol?

Protocols define communication rules between clients and servers. HTTPS (HTTP + TLS) is mandatory for modern web—it encrypts data, enables PWA features (Service Workers), and is required for many browser APIs.

## Key Principles

1. **HTTPS is Mandatory**: Service Workers, Geolocation, Camera access all require HTTPS. HTTP sites show "Not Secure" warning.

2. **TLS Encrypts Everything**: All data encrypted in transit. Man-in-the-middle attacks prevented. Server identity verified via certificate.

3. **Certificate Management**: Use Let's Encrypt for free DV certificates. Automate renewal: the 90-day lifetime drops to 45 days by 2028.

4. **Transport Follows the Data**: Request and answer: HTTP. Only the server speaks: `EventSource`. Both sides talk, often: WebSocket, with reconnect and catch-up.

5. **Methods and Headers Are Behaviour**: GET never changes data. Hashed files get `max-age=31536000, immutable`, HTML `no-cache`, user data `private, no-cache`.

## Best Practices

✅ **DO**:
- Use HTTPS in production, and in development when testing from another device (`localhost` already counts as secure)
- Redirect HTTP to HTTPS (301 redirect)
- Use HSTS headers to prevent downgrade attacks, raising `max-age` in steps
- Set up auto-renewal for certificates
- Use secure cipher suites (TLS 1.2+)

❌ **DON'T**:
- Serve any content over HTTP in production
- Ignore certificate expiration
- Use self-signed certs in production
- Mix HTTP and HTTPS content (mixed content)
- Forget to update certificate on domain changes
- Send HSTS `preload` or `'unsafe-inline'` in `script-src` by default

## Code Patterns

### HTTPS Redirect (Express)

```javascript
// Force HTTPS in production
app.set('trust proxy', 1); // behind one TLS-terminating proxy, or this redirects forever
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && !req.secure) {
    return res.redirect(301, `https://${req.headers.host}${req.url}`);
  }
  next();
});
```

### HSTS Header

```javascript
// Strict Transport Security
app.use((req, res, next) => {
  res.setHeader(
    'Strict-Transport-Security',
    'max-age=31536000; includeSubDomains' // only if every subdomain serves HTTPS
  );
  next();
});

// Or with helmet
const helmet = require('helmet');
app.use(helmet.hsts({
  maxAge: 31536000,
  includeSubDomains: true
}));
```

### Development HTTPS (mkcert)

```bash
# Install mkcert
brew install mkcert  # macOS
mkcert -install

# Create local certificate
mkcert -cert-file localhost.pem -key-file localhost-key.pem localhost 192.168.1.20  # your network address

# Use in Node.js
const https = require('https');
const fs = require('fs');

https.createServer({
  key: fs.readFileSync('./localhost-key.pem'),
  cert: fs.readFileSync('./localhost.pem')
}, app).listen(3000);
```

### Vite HTTPS Dev Server

```javascript
// vite.config.js
import fs from 'fs';

export default {
  server: {
    https: {
      key: fs.readFileSync('./localhost-key.pem'),
      cert: fs.readFileSync('./localhost.pem')
    }
  }
};
```

### Security Headers

```javascript
// Comprehensive security headers
app.use((req, res, next) => {
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');
  
  // Prevent MIME sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // Content Security Policy
  res.setHeader('Content-Security-Policy', 
    "default-src 'self'; frame-ancestors 'none'");
  
  next();
});
```

## Certificate Types

| Type | Validation | Use Case | Cost |
|------|------------|----------|------|
| DV (Domain) | Domain ownership | Most sites | Free (Let's Encrypt) |
| OV (Organization) | Business verification | When a contract asks for it | Paid |
| EV (Extended) | Legal entity check | When a contract asks for it | Paid |

## Related Terminologies

- **API** (Server) - APIs require HTTPS
- **Authentication** (Server) - Tokens must travel over HTTPS
- **PWA** - Service Workers require HTTPS
- **Proxy** (Server) - SSL termination at proxy

## Quality Gates

- [ ] HTTPS in production
- [ ] HTTP → HTTPS redirect
- [ ] HSTS header set
- [ ] Certificate auto-renewal
- [ ] No mixed content
- [ ] Security headers configured, no `'unsafe-inline'` in `script-src`
- [ ] `curl -sI` shows `no-cache` on the HTML and `immutable` on a hashed file
- [ ] A dropped live connection reconnects and catches up without a reload

**Source**: `/docs/server/protocol.md`
