# Agriculture Management API

Umar Azhar · U Devs Batch 6 · Backend project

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

This repository covers the backend portion of the Batch 6 guide. There is no existing React project in this submission.

## Verified on Windows

Both automated API workflows passed against the local PostgreSQL instance. The Postman collection completed 10 requests and 20 assertions with zero failures. Run npm run test:postman inside backend to repeat the collection with Newman.
