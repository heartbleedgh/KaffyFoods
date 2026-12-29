# Administrator sign-in

This change replaces the demo passcode and browser-local authentication flag
with Firebase email/password authentication and a Firestore role verification.
It does not connect the store's inventory, customer records, orders or other
admin data to a shared database yet.

## Prerequisites

- Firebase project: kaffyfoods. Cloud Storage / Blaze is not required.
- Enable Email/Password in Firebase Authentication, create the owner account,
  and copy its UID. Do not share or commit the account password.
- In the default Firestore database, provision admins/{UID} through the
  Firebase console with role (string) = owner and enabled (boolean) = true.
  A second approved administrator may use the role admin. Setting enabled to
  false or removing the document revokes dashboard access.
- Publish the bootstrap rules previously provided, reproduced in
  firebase/admin/firestore.bootstrap.rules. The account can read its own role,
  but cannot list or write any roles through the client. All other collections
  remain closed. Do not apply this starter file over future business rules
  without merging those rules.
- In Vercel Production, use NEXT_PUBLIC_FIREBASE_API_KEY,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, NEXT_PUBLIC_FIREBASE_PROJECT_ID and
  NEXT_PUBLIC_FIREBASE_APP_ID from the Firebase web app. These are public app
  configuration values, not secrets. NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET and
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID are optional for this sign-in.
  Redeploy after changing NEXT_PUBLIC variables.
- Make sure the Firebase Auth account is enabled and uses the same project as
  the Firestore role. Only approved, enabled owner/admin accounts may enter.
  Browser-only demo sign-in is removed; a missing config or role fails closed.

## Verify

Open /admin and sign in with the approved email and password. The dashboard
must remain hidden for signed-out users, unapproved accounts, disabled roles,
and failed or offline verification. The Firebase session is scoped to the
browser tab/session; Sign out locks the dashboard and clears the session.

The stored business data remains a prototype held in browser storage, not a
secure shared business database. Do not add confidential real customer data
until server-authorized storage and collection-specific access controls are
implemented. Review uploads are separately disabled until Firebase Storage is
available and their manager rules are configured.
