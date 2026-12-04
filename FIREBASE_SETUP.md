# Baitak Firebase setup and release checklist

## Existing Firebase project
The frontend is configured for the existing Firebase project `baitak-150bf`. Do not create a replacement project or delete existing collections.

## Apply Firestore rules
1. Open Firebase Console > Firestore Database > Rules.
2. Replace the current rules with the complete contents of `firestore.rules`.
3. Click Publish.
4. Test with a customer and a provider account. Do not use test mode or public write permissions.

## Create the first administrator safely
Admin is intentionally not an option in public sign-up. Create the admin identity manually:
1. In Firebase Authentication, create a user with an email you control and a strong password.
2. Copy that user's UID.
3. In Firestore, open `users` and create a document whose document ID is exactly that UID.
4. Add fields:
   - `fullName` (string)
   - `email` (string; same as the Authentication email)
   - `phone` (string)
   - `role` (string): `admin`
   - `createdAt` (timestamp)
5. Sign in through the Baitak login page. The admin route is `/admin/dashboard`.

Never let a public sign-up form assign `role: admin`. Only an owner-controlled Firebase Console action (or a trusted server using the Admin SDK) should grant that role.

## Run locally
```bash
npm install
npm run dev
```

## Build checks
```bash
npm run lint
npm run build
```

## Important notes
- Firebase web config is a public client configuration, not a server secret. Security depends on Authentication and Firestore Rules.
- Existing provider documents are retained. Provider services and bookings are now designed to be stored in Firestore rather than local component state.
- Earnings, reviews, and notifications still require further implementation before they can be described as fully live features.

## Current implementation scope
- Authentication, customer/provider profiles, provider service CRUD, booking creation/status updates, customer booking history, admin account/provider/booking views, and customer review submission are connected to Firestore.
- New provider registrations start with `status: Pending`; an admin must approve them before public discovery. Existing provider documents without a status are treated as approved for backward compatibility.
- Payment processing and automatic notification generation are not configured. Earnings therefore remain unavailable, and the notifications page will be empty until a trusted notification workflow is added. Review documents are saved, but provider aggregate rating counters are not recalculated automatically.
