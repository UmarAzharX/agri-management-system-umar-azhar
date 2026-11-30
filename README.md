# Agriculture Management System

Umar Azhar · U Devs Batch 6 · React, Redux, Express and PostgreSQL

An Express API for managing crops, sales, field work and equipment. Sequelize stores records in PostgreSQL. Public signup creates a manager. Managers can read and add farm records. Administrators also edit and delete records and manage accounts. The API records changes in the activity log.

## Run on Windows

1. Install Node.js LTS and PostgreSQL with pgAdmin. In PostgreSQL create a login named agri_app and a database named technodevs37 owned by that login.
2. Open PowerShell in the backend folder. Copy .env.example to .env and fill in your database password and a random JWT secret. On Umar's configured laptop the local .env is already populated.
3. Run the following commands. The seed creates local training accounts and sample crops, a worker and equipment. The server listens on the laptop's loopback interface.

~~~powershell
npm ci
npm run test:db
npm run seed
npm run dev
~~~

Open http://127.0.0.1:5000/api/health. In a second terminal in backend, run npm test. This exercises registration, duplicate rejection, authentication, crop CRUD, permissions, buyer uploads, duplicate CNIC and stock validation. The tests remove their sample records and leave activity history. For interactive testing, import Agriculture.postman_collection.json into Postman and run its requests in order.

## Open the frontend

Keep the backend running. Open a separate terminal in the frontend folder and run these commands.

~~~powershell
npm ci
npm run dev
~~~

Open http://127.0.0.1:5173 and sign in with a demo account from the table below, or use **Create a manager account**. Vite forwards API and buyer image requests to the backend on port 5000. Run npm run build inside frontend to produce a production bundle. For a separate API origin, configure VITE_API_URL and allow the frontend origin in Express.

React renders the farm records from the Redux store. Axios attaches the signed-in user's token to API requests. Saving a form sends the change to Express and reloads the records from PostgreSQL. Refreshing the page restores the session and fetches fresh data.

## Browser walkthrough

The overview shows crop health, open tasks, low inventory and four measures from the API records.

- Crops are due when their cutting date is today or earlier and no harvest quantity has been recorded.
- Workers present counts today's Present and Half-day attendance records.
- Equipment is due when its service interval has elapsed since the last service, or since purchase for its first service.
- Profit by crop is total recorded buyer sales in PKR minus expenses assigned to that crop. Enter the total sale amount on the buyer form. If a sale has no amount, the dashboard flags the missing figure. General farm expenses are excluded.

![Farm overview with live crop health](docs/screenshots/overview.png)

A signed-in manager can view the crop register and add a crop. Refreshing preserves the new record and the login session.

![Manager crop register with the Add crop control](docs/screenshots/manager-crops.png)

An administrator can edit the same record or delete it after confirmation. The API also checks the role on each protected change.

![Administrator crop register with Edit and Delete actions](docs/screenshots/admin-crops.png)

Browser verification covered manager signup and sign-in, persistence after refresh, a buyer photo upload, create/edit/delete operations across all ten farm modules, account management and the activity log.

## Local training accounts

| Role | Username | Password |
| --- | --- | --- |
| Administrator | admin | Admin@123 |
| Manager | manager | Manager@123 |

## Endpoints

All paths start with /api. Sign in with POST /users/login and pass the returned user.token as a Bearer token.

| Resource | Operations |
| --- | --- |
| /health | GET |
| /users/register, /users/login | POST |
| /users/me, /users/logout | GET profile, POST logout |
| /users | Admin list, create, get by ID, update and delete |
| /crops, /orders, /buyers, /tasks, /expenses | GET and POST on collection, GET, PUT and DELETE by ID |
| /inventory, /workers, /attendance, /equipment, /maintenance | Same five operations |
| /activity | GET activity history |

Buyers use multipart form data with name, cnic, cropId, quantity, date and a photo field containing a JPG or PNG up to 1 MB. Crop lists accept status, search, sort and order. Login returns user at the top level. Other resource endpoints return succeeded, message and data.

## How a request works

For a crop edit, Express matches PUT /api/crops/:id. The authentication middleware verifies the JWT, loads the current user and checks for the admin role. The controller updates the crop through Sequelize, records the action and returns JSON.

The React client lives in frontend and the Express service lives in backend.

## Verified on Windows

Both automated API workflows passed against the local PostgreSQL instance. The Postman collection completed 10 requests and 20 assertions with zero failures. Run npm run test:postman inside backend to repeat the collection with Newman.


### API test results

The Postman collection runner (Newman) sent 10 requests to the local API and passed all 20 assertions. The screenshot shows the admin delete request succeeding, an unauthenticated request returning HTTP 401, and the run totals.

![Newman API test run showing 10 requests, 20 assertions and zero failures](docs/screenshots/api-test-results.png)
