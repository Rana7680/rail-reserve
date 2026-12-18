# RailReserve server setup

## Administrator account

Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 12 characters in `server/.env`. From the server directory, run:

```powershell
npm run admin:create
```

The script creates or promotes that account and applies the configured password. Public registration cannot create administrator accounts. Sign in through the regular login page; administrator accounts are sent to the dashboard.

## Password reset email

Forgot-password links require a working SMTP account. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, and `CLIENT_URL` in `server/.env`. Reset links are single-use and expire after 30 minutes. Never commit or share the SMTP password.

## Booking and customer care

Bookings accept one to four passengers, entered individually, and offer General, Sleeper, AC First Tier, AC 2 Tier, and AC 3 Tier coach classes. The demo uses pooled train availability and the same displayed fare for every class; it does not represent live railway inventory or pricing. Customer-care requests require a signed-in user and support Payment, Berth / Seat, Train, Booking, and Other categories. Administrators can review and respond to requests in the dashboard.
