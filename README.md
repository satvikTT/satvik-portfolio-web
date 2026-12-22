# Satvik Bhagat · Portfolio

[Live portfolio](https://satvik-portfolio-web.vercel.app/)

The portfolio presents my M.Tech in Artificial Intelligence at IIT Kharagpur, my background in cybersecurity, and selected projects in information retrieval, image forensics, financial modelling and explainable AI.

## Local development

Use Node.js 24 and npm. Run the following commands in the project root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). On Windows you can also use Start-Portfolio.cmd.

Run `npm test` to check the contact form logic. Run `npm run build` for the production build.

## Portfolio content

| Area | Location |
| --- | --- |
| Introduction and video | src/components/Intro.jsx and public/avatar.mp4 |
| Projects and illustrations | src/components/Work.jsx and public/images |
| Skills | src/components/Skills.jsx |
| Internships and certifications | src/components/Experience.jsx, src/components/Credentials.jsx and public/proofs |
| Education | src/components/Education.jsx and src/components/educationGlobe.js |
| Résumé | public/resume.pdf |
| Contact | src/components/Contact.jsx and src/lib |

To update the résumé, replace `public/resume.pdf` and keep the filename. The header and sidebar use the same link.

## Inbox and deployment

The local development server stores submissions in a private SQLite database by default. Run `npm run inbox` to read local test submissions. Local mode does not send email.

The production form uses Neon Postgres for storage and Resend for notifications. Configure the values named in `.env.example` in the hosting environment. Leave LOCAL_INBOX unset in production. Keep credentials and the local inbox out of Git.

| Variable | Purpose |
| --- | --- |
| DATABASE_URL | Neon connection string for message storage |
| CONTACT_TO | Destination inbox |
| CONTACT_FROM | Verified sender address |
| RESEND_API_KEY | Email delivery |
| CRON_SECRET | Authorization for the scheduled notification retry |

The application creates the message tables on first use. If storage is unavailable, the page directs visitors to email. The Vercel schedule retries pending notifications daily.

## Credits

See the licenses directory for font and icon credits and [education asset credits](public/education/credits.txt) for the map and university emblems.
