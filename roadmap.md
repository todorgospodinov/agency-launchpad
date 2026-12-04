# Real News Agency
- [ ] Add administrator-only AI writing and editorial review with ChatGPT
- [ ] Verify AI authorization, live generation and newsroom controls
- [x] Home, search, latest-news carousel and article pages
- [x] Sign-in, registration, password recovery and profiles
- [x] Personal article creation and editing
- [x] Newsroom management
- [x] Verify public search, article reading, mobile menu and signed-out access guards
- [ ] Verify signed-in submission, editing and newsroom actions — blocked: no account exists yet
- [x] Remove admin provisioning UI and RPCs; verify role-write protection
- [x] Document manual admin assignment and all application environment variables
- [x] Run admin security regression tests; all 11 security/routing tests pass
- [ ] Place timestamped SQL under supabase/migrations — blocked: platform restricts writes to that managed directory; README maps committed SQL to portable filenames

## Uploaded hardening brief
- [ ] 1–3: Protect editorial fields, published deletion and bylines; verify migration
- [ ] 4: Untrack environment values and document Vercel configuration
- [ ] 5–6: Deduplicate home stories and clean empty search parameters
- [ ] 7: Preserve safe destinations after login
- [ ] 8–9: Clarify assistant configuration and document Google setup
- [ ] Run lint, tests and browser verification; review automatic typecheck
