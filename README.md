# Campus Clearance

A marketplace for college students to sell items they no longer need: furniture, electronics, books, vehicles, hostel items and appliances. It's built for students who are moving out or graduating.

## Features

- **Browse and filter** listings by category, price range, condition (Like New / Good / Fair), location and keyword
- **Post a listing** with up to 5 photos (compressed automatically), price, condition, description and contact details
- **Admin review:** every new listing starts as *pending*. An admin approves or rejects it, with a reason, before it goes live. Listings can also be marked featured, urgent or verified
- **Accounts** with email sign-up, sign-in and password reset (Firebase Authentication)
- **Report a listing** and a **support form**, with email notifications through EmailJS

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS · shadcn/ui · Zustand · Firebase (Auth + Firestore) · EmailJS

## Run it locally

```bash
npm install
npm run dev      # starts the dev server at http://localhost:5173
npm run build    # production build into dist/
```

The Firebase and EmailJS settings are in `src/config/firebase.ts` and `src/services/emailService.ts`. These web keys are public by design. The database itself is protected by Firestore security rules, which are set in the Firebase console.

## Project structure

| Path | What it is |
|---|---|
| `src/App.tsx` | Main page: listings grid, filters, header |
| `src/components/` | Listing, item detail, sign-in, report, support and admin modals; `ui/` holds shadcn components |
| `src/services/` | Firestore data access and email sending |
| `src/store/useStore.ts` | App state (Zustand) |
| `src/types/` | Listing, user and filter types |
