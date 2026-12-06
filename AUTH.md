# Authentication — Access Token + Refresh Token (cookie based)

Ye project ab **do JWT tokens** use karta hai aur dono **httpOnly cookies** me rehte
hain. Pehle sirf ek access token tha jo `localStorage` me save hota tha aur har
request me `Authorization: Bearer <token>` header se jaata tha. Ab:

- **Access token** — short lived (default **15 min**). Har API request ke saath
  cookie me automatically jaata hai.
- **Refresh token** — long lived (default **7 days**). Sirf naya access token banane
  ke liye use hota hai (`/api/auth/refresh`).

Dono tokens **`httpOnly` cookies** me hain, isliye JavaScript unhe padh nahi sakta →
XSS ke against safe. Browser inhe automatically bhejta hai kyunki frontend
`withCredentials: true` use karta hai.

---

## Dono tokens kyun? (concept)

| | Access token | Refresh token |
|---|---|---|
| Lifetime | chhoti (15 min) | lambi (7 days) |
| Kaam | har request authenticate karna | naya access token lena |
| Agar leak ho | kam nuksaan (15 min me expire) | server pe revoke kiya ja sakta hai |
| Secret | `ACCESS_TOKEN_SECRET` | `REFRESH_TOKEN_SECRET` (alag) |

Agar sirf ek lamba token rakhein to leak hone par wo kaafi der tak valid rehta hai.
Access token chhota rakhte hain taaki chori hone par jaldi bekaar ho jaaye, aur
refresh token se user ko baar-baar login na karna pade.

---

## Request flow

```
Register / Login
        │  server 2 cookies set karta hai:
        ▼  accessToken (15m) + refreshToken (7d)
┌─────────────────────────────────────────────┐
│  Har API call → browser cookies bhejta hai    │
│  auth_middleware accessToken cookie padhta hai │
└─────────────────────────────────────────────┘
        │
        ├─ access valid  → request chalti hai ✔
        │
        └─ access EXPIRED → 401
                 │  frontend axios interceptor automatically:
                 ▼  POST /api/auth/refresh  (refreshToken cookie)
            ┌───────────────────────────────────────┐
            │ server refresh verify karta hai + DB    │
            │ me stored token se match karta hai      │
            │ → naye accessToken + refreshToken deta  │
            │   hai (ROTATION)                        │
            └───────────────────────────────────────┘
                 │
                 ▼  original request dubara chalti hai ✔

Logout → cookies clear + DB me refresh_token = NULL (revoke)
```

---

## Security points jo implement hue

1. **httpOnly cookies** — JS token read nahi kar sakta (XSS protection).
2. **Alag secrets** — access aur refresh ke secrets alag hain.
3. **Token rotation** — har refresh pe naya refresh token milta hai; purana
   turant invalid ho jaata hai.
4. **Server-side revocation** — current refresh token `users.refresh_token`
   column me store hota hai. Logout pe `NULL` → token reuse 401 deta hai.
5. **CORS with credentials** — cookies ke liye origin `*` nahi chal sakta, isliye
   `FRONTEND_URL` whitelist kiya gaya hai (`supports_credentials=True`).
6. **Postman/curl fallback** — middleware `Authorization: Bearer` header bhi
   accept karta hai agar cookie na ho.

> **Production note:** https pe `.env` me `COOKIE_SECURE=true` aur
> `COOKIE_SAMESITE=None` set karein (cross-site cookies ke liye zaroori).

---

## API endpoints

| Method | Route | Auth | Kaam |
|---|---|---|---|
| POST | `/api/auth/register` | public | account + 2 cookies set |
| POST | `/api/auth/login` | public | 2 cookies set |
| POST | `/api/auth/refresh` | refresh cookie | naya token pair (rotation) |
| GET  | `/api/auth/me` | access cookie | current user |
| POST | `/api/auth/logout` | access cookie | cookies clear + refresh revoke |

---

## Files jo change hue

**Backend**
- `config/env.py`, `.env.example`, `.env` — refresh secret/expiry + cookie options
- `utils/token.py` — `generate_access_token` (15m), `generate_refresh_token`, verifiers
- `utils/response.py` — `with_auth_cookies()`, `clear_auth_cookies()` helpers
- `controllers/auth_controller.py` — cookies set/clear, `refresh()`, rotation
- `middlewares/auth_middleware.py` — token cookie se padhta hai (header fallback)
- `routes/auth_routes.py` — naya `POST /refresh`
- `models/user_model.py` + `config/db.py` — `refresh_token` column + auto-migration
- `sockets/chat_socket.py` — socket handshake cookie se token leta hai
- `app.py` — CORS + socket.io origin = `FRONTEND_URL` (credentials ke saath)

**Frontend**
- `config/axiosInstance.js` — `withCredentials:true` + 401 pe auto-refresh interceptor
- `config/socket.js` — `withCredentials:true`, localStorage token hata
- `features/auth/state/auth/authAction.js` — localStorage hata, `logoutUser` thunk
- `features/auth/state/auth/authSlice.js` — logout state clear (cookie server clear karta hai)
- `app/routes/AppRoutes.jsx` — `auth:logout` event → state clear
- `app/layouts/HomeLayout.jsx` — logout ab backend ko call karta hai
