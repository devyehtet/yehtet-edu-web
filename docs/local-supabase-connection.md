# Local LMS Connection

## Project Identity

- Working copy: `/Users/yehtet/Downloads/yehtet-edu-web-fresh`.
- Repository: `https://github.com/devyehtet/yehtet-edu-web`.
- Application: the React/Vite LMS at the repository root, not `ads-class`.
- Existing LMS Supabase reference: `thkgxaxwufjzrdaqeprr`, under **Ye Htet's projects**.
- Existing project URL: `https://thkgxaxwufjzrdaqeprr.supabase.co`.

Use this existing project to retain the existing Auth user IDs and enrollment metadata. Do not create a replacement project, reset the database, rotate keys, recreate users, or rerun schema files as part of reconnecting this working copy.

## Local Safety Mode

The local `.env` is ignored by Git and readable only by its owner. It contains the existing project URL and public browser key, plus:

```dotenv
VITE_SUPABASE_READ_ONLY=true
VITE_ENROLLMENT_STORAGE=formspree
```

Read-only mode allows existing student sign-in and cloud reads, but blocks the LMS's shared lesson, meeting, comment, and student-progress writes and comment deletion. Admin changes can still appear locally; they are not published to the shared database in this mode. This is a client-side development guard, not a change to server permissions or RLS.

No admin password or service-role key was copied from the live site. No student credentials are stored in this document. The private enrollment endpoint remains disabled.

## Verification

```sh
npm ci
node --test tests/*.test.mjs
npm run build
npm run dev -- --host 127.0.0.1 --port 5199 --strictPort
```

Verify the existing Supabase Auth health/settings and lesson-state metadata using GET requests only. Test an existing student's credentials directly in the local login form; do not put passwords in chat or create test users in production.

The `ads-class` Supabase project (`lrwvgucqjpmshxumzjdw`) is a separate application and must not be paused, reconfigured, or used as this LMS's database.
