# FinLogger frontend

The React dashboard lives in this directory and uses the Express API from the
parent project.

Start the backend from the project root:

```bash
npm start
```

In another terminal, start the frontend:

```bash
cd views
npm install
npm start
```

Vite serves the dashboard on port 5173 and proxies `/api` requests to the
backend on port 3001. The dashboard opens to January 2020 to show the sample
expenses stored for `USER_1`; use the month picker to view another month.
