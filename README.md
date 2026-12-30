# Orbit project workspace

A React and TypeScript project-management UI prototype with an overview dashboard, project summaries, a team directory, task list, Kanban board, task details, comments, and notifications.

## Run locally

```bash
npm install
npm run dev
```

Create tasks, update their status, mark tasks complete, and add comments. Task changes are saved in the current browser's local storage. The dashboard starts with sample workspace data.

## Current scope

This is a frontend-only prototype. Login, roles and permissions, server-side project and team management, file uploads, persistent comments, real notifications, WebSockets, and the Spring Boot/MySQL API are not connected. Sample dashboard metrics and notification content are illustrative. Do not use this prototype to store sensitive or production data.

Run `npm run build` to type-check and create the production frontend bundle in `dist/`.
