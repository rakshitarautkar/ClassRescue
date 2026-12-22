# ClassRescue API
Interactive documentation: http://127.0.0.1:8000/docs

| Method | Endpoint | Notes |
|---|---|---|
| GET | /api/health | `{"status":"ok"}` |
| GET | /api/timetable | `date`, `timetable` |
| POST | /api/disruptions | Body: `message`, optional `type` (teacher/room), `date`. Status: recorded, already_reported, needs_clarification |
| GET | /api/disruptions | Times are minutes after midnight |
| GET | /api/affected-classes | Sessions with their causes |
| GET | /api/suggestions | pending or unresolved |
| POST | /api/suggestions/{id}/apply | Body `{"confirm_qualification": true}` for unverified teachers. Invalid: status unresolved with reasons |
| POST | /api/suggestions/{id}/reject | Returns the next options |
| GET | /api/notifications | Student notices |
| GET | /api/history | Applied and rejected changes |
| POST | /api/reset-demo | Restores the original data |

Invalid request bodies return 422; unknown or out-of-date suggestion ids return 404.
