# Imran Finance 2027

A private, mobile-friendly personal income and expense tracker built with Firebase Authentication, Cloud Firestore, and GitHub Pages.

## Setup
1. In Firebase Console, open Authentication → Sign-in method and enable Email/Password.
2. Create a Cloud Firestore database.
3. Open Firestore → Rules, paste the contents of `firestore.rules`, and Publish.
4. In Firebase Console → Authentication → Settings → Authorized domains, add the GitHub Pages domain for this repository if it is not already present.
5. In GitHub repository Settings → Pages, deploy the `main` branch from the root folder.
6. Open the published site and create your account with an email and password.

## Privacy
The Firebase web config is intended for browser use. Actual access control is enforced by Firebase Authentication and Firestore Security Rules. Never put passwords, PINs, service-account credentials, or private records in this public repository. Each signed-in user can access only their own transaction collection.

## Included
- Email/password sign-in and account creation
- Income and expense entries
- Category, date, and optional note
- Live income, expense, and balance totals
- Delete transaction
- Responsive mobile layout

More reporting and savings features can be added after the Firebase setup is verified.
