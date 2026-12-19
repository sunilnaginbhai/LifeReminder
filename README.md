# LifeReminder · Authentication API

This stage of the reminder project implements account registration, login, token refresh and logout. The [authentication flow guide](./AUTH_FLOW_DOCUMENTATION.html) can be opened locally in a browser.

## Routes

The [Express app](./app/app.js) mounts the [authentication router](./routes/auth.routes.js) under `/api/auth`.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | /register | Create an account |
| POST | /login | Start a session |
| POST | /refresh | Request a new access token |
| GET | /me | Read the signed-in profile |
| POST | /logout | End the session |

Reminder scheduling and delivery are outside the current API.

## Run locally

Install dependencies with `npm ci`. Review the configuration in `config/`, supply local environment values and start the API with `npm run dev`.
