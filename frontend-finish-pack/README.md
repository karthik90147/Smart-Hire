# AI SmartHire - frontend finish pack

Checked against the real backend in this repository (Backend/). Copy the files into your
local `client/` folder, keeping the same sub-folders.

| File (under client/src) | Status | Purpose |
|---|---|---|
| App.jsx | REPLACE | all routes and who may open them |
| components/Navbar.jsx | REPLACE | menu that changes with the user's role |
| components/ProtectedRoute.jsx | REPLACE | login / role guard |
| components/Notice.jsx | NEW | red/green message box |
| constants/status.js | NEW | status colours + allowed status moves (matches Application.js) |
| utils/normalize.js | NEW | turns server JSON into what pages draw |
| pages/Applicants.jsx | REPLACE | recruiter hiring desk for one job |
| pages/InterviewResults.jsx | NEW | recruiter: report + scores; candidate: thank-you page |
| pages/Dashboard.jsx | NEW | recruiter stats + Recharts charts |
| pages/Profile.jsx | NEW | edit profile, change password |

Backend changes (copy by hand into your server files, then restart the server):

1. server-additions/interviews-job-route.js  -> routes/interviews.js (near the top, above '/:id/...' routes)
2. server-additions/applications-job-populate.js -> routes/applications.js (the GET '/job/:jobId' query)
3. routes/interviews.js also needs GET '/mine' for candidates (see the chat, Step 31A) if you have not added it yet.

Design note: your backend lets only recruiters read AI scores (`/results`, `/report`), so a candidate who
finishes an interview sees a thank-you page. The recruiter reviews the scores and decides.
