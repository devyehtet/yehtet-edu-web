# Student Sessions

The LMS uses the official Supabase JavaScript Auth client when the existing
Supabase public configuration is present. Existing students sign in once with
their unchanged email and password after this release. Refresh then restores
their session, including the requested private route.

## Security And Compatibility

- The browser uses only the publishable key. No secret key is required for login.
- The SDK persists and renews its Auth tokens. Passwords and a trusted login-role
  flag are not stored by this session feature.
- Session restoration calls `getUser()` before granting access. Enrollment and
  account status come from administrator-owned `app_metadata`, not the browser
  roster, editable user metadata, or an unverified cached user.
- Configured production student login does not fall back to code-based passwords
  after Supabase rejects an account. All 50 migrated students and the original
  three Auth accounts continue using their existing Supabase credentials.
- A validated legacy ID is retained for migrated students so existing per-student
  local progress and payment references remain associated with the same person.
- Logout revokes only the current browser's test/user session, not other devices.
  Cached Auth data is also cleared if the network is unavailable during logout.
- The existing two-hour inactivity limit survives refresh. A refresh alone does
  not extend it. Disabled accounts and missing course enrollment fail closed.
- Admin authentication remains unchanged and is not persisted by this feature.
- No Auth users, course metadata, payments, database tables, or storage policies
  are created or modified by the feature. The private enrollment rollout remains
  paused. `ads-class` is outside this change.

## Verification

Run `node --test tests/*.test.mjs` and `npm run build`.

The focused tests include real SDK clients with an isolated mock Auth server,
fresh-client restoration, expired-token renewal, invalid credentials, rejected
enrollment, offline logout, idle expiry, and late-response/logout races.

Three representative migrated accounts were also checked against the original
live Supabase project with the public client key: one Digital Marketing student,
one dual-course student, and one Media Planning and Buying student. Each passed
sign-in, fresh-client restore, token refresh, and local logout. Test credentials
and tokens were kept out of reports; only the test sessions were signed out.

The production website is unchanged until these source changes are deployed.
An in-memory login from the old release cannot be converted without signing in
once because that release discarded the Supabase refresh token.
