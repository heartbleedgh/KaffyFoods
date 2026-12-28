# Customer reviews — activation guide

Kaffy reviews are separate from the existing browser-local shop and CRM. The
navigation tab and review gallery ship with uploads disabled. Reviews are only
shown beneath the catalogue if a published record exists. Customer accounts are
not required to view reviews. No demo testimonials are seeded.

## Firebase setup (one time)

The integration assumes the default native Firestore database, the configured
Cloud Storage bucket, and Firebase Email/Password authentication. The project
and its security rules must be reviewed before enabling this feature.

1. In the intended Firebase project, confirm the default Firestore database and
   Cloud Storage bucket exist. Storage may require a billing-enabled project.
2. Enable Authentication > Sign-in method > Email/Password. Add a dedicated
   owner/review-manager user in Authentication > Users. Use a strong password.
   Copy that user's UID (not their password).
3. In Firestore, create a document **reviewManagers/{UID}** with the boolean
   field **enabled: true**. Do not allow clients to create or edit manager roles.
   To revoke access, delete the role document or set enabled to false.
4. Review the prototype rules in firebase/reviews/firestore.rules and
   firebase/reviews/storage.rules. For a new unused database/bucket, these
   standalone rules deny unrelated paths by default. For an existing project,
   merge only the review-specific functions and matches in the relevant scopes.
   Do NOT replace or weaken unrelated rules. Remove any overlapping broad
   public-write/read rules; Firebase allows access when ANY matching allow
   grants it, so a broad test-mode match defeats these rules. Confirm
   Storage's cross-service Firestore permission prompt if shown.
5. In Firestore > Indexes, add a composite index for customerReviews:
   published (ascending), createdAt (descending), collection scope. Wait
   for it to become ready. The reference index is in
   firebase/reviews/firestore.indexes.json. Merge with existing indexes.
6. In Vercel, confirm the web app configuration matches the same Firebase
   project: NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
   NEXT_PUBLIC_FIREBASE_PROJECT_ID, NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID, NEXT_PUBLIC_FIREBASE_APP_ID.
   These are Firebase web configuration values, not a service-account key.
   Only after validating the rules and manager account, add
   NEXT_PUBLIC_KAFFY_REVIEWS_ENABLED=true (Production; Preview if also ready),
   then redeploy so the NEXT_PUBLIC variables are in the browser build.

## Adding a customer review

Open /admin > Customer Reviews. Sign in using the approved Firebase user (the
existing demo admin passcode does NOT authorize any Firebase reviews writes).
Choose WhatsApp screenshot (JPG/PNG/WebP, up to 8 MB) or customer video
(MP4/WebM, up to 50 MB). Check the local preview and remove phone numbers,
addresses and other private details before uploading. Only upload material you
have permission to publish. Save as draft, preview, then publish.

Only the published records are listed publicly. Unpublish hides a review from
the public gallery; a previously copied Firebase download URL may remain valid.
Use Delete to remove the original Storage object and record if withdrawing
permission, and remember previously downloaded copies cannot be recalled.
Never upload highly sensitive or unredacted material, even as a draft.
Videos are played only after a shopper explicitly opens the review and presses
play. The catalogue loads no review media, and its link is fetched only as
shoppers approach the bottom of the catalogue.

## Verification before activation

The review-specific prototype rules passed local Firebase Emulator tests. Re-run
with npm install and npm run test:reviews-rules (Java is required). This command
uses the isolated demo-kaffy-reviews project, never the live Firebase project.

- Verify draft review reads/writes are denied to anonymous and unapproved users.
- Verify role self-assignment is denied and that authorized managers can upload,
  preview, publish, unpublish and delete. Attempt invalid type/size and schema.
- Verify a published review appears in a fresh signed-out browser on another
  device, can be opened, and disappears on unpublish. Verify the file is removed
  on Delete. Confirm the catalogue and WhatsApp checkout work when reviews are
  disabled or Firebase is unavailable.
- The rules are a reviewed prototype, not a verified live policy. Do not enable
  or spend ad budget until production access and cross-device tests pass.

This change does not migrate shop inventory, order records, or CRM data from
localStorage and does not secure the existing demo admin portal; only the
review-management Firebase authorization is new.
