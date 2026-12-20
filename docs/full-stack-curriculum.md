# Full Stack Digital Marketer Curriculum

The existing course entered through `/courses/full-stack-digital-marketer` has the
owner-supplied curriculum from the 202-slide, 14-week course deck. It is not a
duplicate course or a new enrollment grant.

## Structure

| Level | Weeks | Lessons |
| --- | --- | --- |
| Strategy | 1-2 | 1-6 |
| Content & Organic | 3-6 | 7-18 |
| Data & Measurement | 7-8 | 19-24 |
| Paid & Lifecycle | 9-12 | 25-36 |
| AI & Career | 13-14 | 37-42 |

The 40 practical labs exclude the midterm pitch (24) and final pitch (42).
The capstone is included within the 42 lessons, not an extra sixth level or
43rd lesson. Full Stack now opens as a classroom rather than a public enrollment
overview. Its existing course URL goes to the common sign-in for a guest, and
to the verified account's assigned classroom for a signed-in student. An old
overview tab also redirects, so it cannot retain the per-course Enroll and
Already enrolled? Sign in buttons. Other public course overviews are unchanged.
The student dashboard and lesson player list the orientation and core modules.
The private deck remains the source for the full teaching material.

## Shared Student Workspace

The normal student dashboard and signed-in course list show only the courses
assigned to that verified account. Full Stack students see Full Stack; existing
cohorts retain only their own classes. Multi-course students retain all their
assigned courses. An enrolled course opens from the same authenticated
session, with no separate login. Existing completion and watch progress from
other classes is retained when switching. Signed-in users are not routed back
to the login form, and selecting a course before sign-in preserves the requested
class when the verified account has access.

The signed-out public catalog remains available and does not grant enrollment.
Full Stack cards use Open class and the common sign-in route; they do not send
students into the separate registration form. An existing cohort member opening
that class link still lands in their own assigned class, not Full Stack.
Other unassigned courses keep their public overview. No account metadata,
course membership, password, payment record, or production configuration is
changed by this UI update.

## Access Boundaries

The source deck is private. Its sharing settings were not changed, and neither
the deck URL nor its full teaching material is embedded in the public website.
No placeholder videos were published. Two owner-supplied Loom videos are now
available to enrolled students in a separate Getting Started module: Full Stack
Digital Marketer Intro, then How to Learn in Class. The 42 core lesson videos
remain pending. The public course page lists the orientation titles but does
not embed their players. Course progress includes both orientation videos and
the 42 core lessons, so finishing orientation cannot complete the whole course.

Loom uses its official embed URL format. These two orientation videos use an
explicit self-reported completion action, not a fabricated watch percentage;
Vimeo watch rules remain unchanged. No video privacy settings are changed.
Existing lesson IDs, enrolled
students, payment data, login sessions and the paused private-intake rollout are
unchanged. `ads-class` is not modified.

The fee, intake date, installments and registration transport retain their
existing configuration. Registration remains separate from payment verification
and account creation. The registration page links back to the full curriculum.

## Verification

Run `node --test tests/*.test.mjs` and `npm run build`. Check all five curriculum
accordions, shared dashboard course actions, guest login intent, and
course-to-registration navigation on desktop and narrow layouts.
