# API access policy

Staff authentication is based on the signed `vlu_user_session` HttpOnly cookie. Staff endpoints accept active `ADMIN` and `LECTURER` accounts unless marked admin-only below. Authorization is enforced by the API handler; hiding a page in the browser is not an access control.

## Public endpoints

These endpoints do not require a staff session:

| Method | Endpoint | Reason |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Starts a staff session. |
| `POST` | `/api/auth/signup` | Lets a staff member request an account; new accounts remain pending approval. |
| `POST` | `/api/auth/logout` | Clears the session cookie, including an invalid or expired cookie. |
| `POST` | `/api/qr/verify` | Student phone check-in. The request provides the short-lived station token and student ID; it does not use a staff cookie. |

The student mobile check-in flow uses `/api/qr/verify`. The station endpoints `/api/qr/session` and `/api/qr/live` are staff-only. `/api/attendance/scan` is the staff-operated barcode station and is not the mobile check-in endpoint.

## Staff endpoints

| Method | Endpoint | Access |
| --- | --- | --- |
| `GET`, `POST` | `/api/dashboard` | Staff |
| `GET`, `POST`, `DELETE` | `/api/schedules` | Staff |
| `GET`, `POST`, `PATCH`, `DELETE` | `/api/equipments` | Staff |
| `GET`, `PATCH`, `DELETE` | `/api/incidents` | Staff |
| `POST` | `/api/incidents/create` | Staff |
| `GET`, `POST`, `PATCH` | `/api/attendance/scan` | Staff |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/students` | Staff |
| `POST` | `/api/students/import` | Staff |
| `GET`, `POST` | `/api/students/qr` | Staff |
| `GET` | `/api/qr/session`, `/api/qr/live` | Staff |
| `GET` | `/api/auth/me`, `/api/auth/profile` | Staff |
| `GET` | `/api/audit-logs` | Admin |
| `PATCH` | `/api/auth/profile` | Staff |
| `POST` | `/api/auth/change-password` | Staff |
| `PATCH` | `/api/attendance/logs/[id]` | Admin |
| `GET`, `POST`, `PATCH`, `DELETE` | `/api/users` | Admin |

