# Baitak Demo Database Setup

This project uses Firebase Authentication + Cloud Firestore. The demo seeder creates linked demo Auth users and Firestore records so the app's role checks and booking relationships work together.

## Important
- This creates fictional demo accounts and data in the existing Firebase project configured in `src/firebase.js`.
- Run it only in your own development/demo Firebase project after confirming the project ID.
- The script uses Firebase Admin SDK and bypasses Firestore Security Rules. Keep `serviceAccountKey.json` private and never commit or send it.
- Re-running the script updates the same demo documents and reuses Auth accounts with the same emails. It does not delete existing user data.
- Demo password for seeded accounts: `BaitakDemo!2026`. Change it before exposing the app publicly.

## Steps
1. In Firebase Console, open Project settings > Service accounts.
2. Generate a new private key for the Firebase Admin SDK and download the JSON file.
3. Rename it to `serviceAccountKey.json` and place it in the project root beside `package.json`.
4. Verify the project ID in `src/firebase.js` matches the intended Firebase project.
5. In Command Prompt (not PowerShell if npm.ps1 is blocked), run:

```cmd
npm install
npm run seed:demo
```

6. Open Firebase Console > Authentication > Users. You should see 8 demo accounts.
7. Open Firestore Database > Data. The script creates/updates `users`, `providers`, `services`, `bookings`, `reviews`, and `notifications`.

## Demo logins
All accounts use password `BaitakDemo!2026`.

Providers:
- ahmed.provider@beitak-demo.com
- mariam.provider@beitak-demo.com
- omar.provider@beitak-demo.com
- salma.provider@beitak-demo.com
- mahmoud.provider@beitak-demo.com

Customers:
- nour.customer@beitak-demo.com
- youssef.customer@beitak-demo.com
- laila.customer@beitak-demo.com

## Notes
- These are fictional identities, not real customers or providers.
- Provider IDs in Firestore are the matching Firebase Authentication UIDs, so bookings can be created against them.
- The sample bookings include Pending, Confirmed, Completed, and Cancelled states to populate dashboards and history screens.
- If the app requires email verification, the seeded accounts are created with `emailVerified: true`.
