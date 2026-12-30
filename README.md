# Job Portal

A job portal built with React as a training project. Job seekers can find and apply for jobs, and recruiters can post jobs and manage applicants.

## Features

**Job seeker**
- Search by title, company, city or skill
- Filter by work style (Remote, Hybrid, On-site), experience and salary
- Sort by newest or highest salary
- View job details
- Apply with a resume (PDF, DOC or DOCX, up to 5 MB)
- Track application status: Submitted, In review, Interview, Offer

**Recruiter**
- Post, close and reopen jobs
- View applicants and change their status

## Technologies

HTML, CSS, JavaScript and React 18. The `htm` library provides JSX-like syntax, so no build step is needed.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page shell and library links |
| `style.css` | Styling and responsive layout |
| `script.js` | React components and app logic |

## How to run

1. Keep the three code files in the same folder.
2. Open `index.html` in a web browser.
3. Stay connected to the internet, because React loads from a CDN.

## How to try it

1. Log in as a job seeker and apply for a job.
2. Log out, then log in as a recruiter.
3. Change the application status.
4. Log in again as the job seeker with the same email to see the update.

## Limitations

- The login is a demo role selection with no password or account creation.
- There is no backend. Data is saved only in your browser's local storage.
- Resume files are not uploaded. Only the file name is saved.
- All recruiters see the same jobs and applicants.
- The starting jobs and companies are sample data.

## Possible improvements

- User accounts with secure authentication
- A backend and database
- Real resume uploads
- Separate job lists for each recruiter
