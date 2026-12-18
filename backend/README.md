# MERNexus Backend

This backend powers the MERNexus admin dashboard with a REST API for managing users, products, and orders. It is built with Express and Mongoose and connects to MongoDB through environment-based configuration.

See the [main project documentation](../README.md) for the full-stack overview.

## Overview

The backend follows a simple layered structure:

- Express app entrypoint in [server.js](server.js)
- Application wiring in [src/app.js](src/app.js)
- MongoDB connection logic in [src/config/db.js](src/config/db.js)
- Route handlers in [src/routes](src/routes)
- Controllers in [src/controllers](src/controllers)
- Mongoose models in [src/model](src/model)

The API exposes REST endpoints under the root paths /users, /products, and /orders.

## Backend Tech Stack

- Node.js
- Express.js
- Mongoose
- CORS
- dotenv
- nodemon (development)

## Backend Folder Structure

```text
backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── orders.controller.js
│   │   ├── products.controller.js
│   │   └── user.controller.js
│   ├── model/
│   │   ├── orders.model.js
│   │   ├── products.model.js
│   │   └── user.model.js
│   ├── routes/
│   │   ├── order.routes.js
│   │   ├── product.routes.js
│   │   └── user.routes.js
│   └── app.js
├── server.js
└── package.json
```

## Installation

```bash
cd backend
npm install
```

## Tests

Run the backend test suite from this directory:

```bash
npm test
```

The tests use Node's built-in `node:test` runner and are grouped by what they
check:

- `test/unit.test.js` checks small, isolated rules: promotion pricing, product
  validation, language selection, API error formatting, admin identification,
  and aggregation pipeline contents.
- `test/functional.test.js` checks controller behavior using fake database
  methods. It verifies inputs, the newsletter upsert, review upsert, and order
  validation without needing MongoDB or sending email.
- `test/integration.test.js` sends request-shaped streams through the real
  Express application. It covers health/CORS behavior, newsletter validation,
  and authentication middleware. It does not open a network port or connect to
  MongoDB.
- `test/auth-flow.test.js` runs registration, email verification, password
  login, and two-factor verification against an in-memory user stub. It checks
  the email codes, failed-code handling, and returned access token.
- `test/mailer.test.js` captures generated mail instead of sending it and
  checks localization and HTML escaping.
- `test/uploads.test.js` sends multipart requests through the real Multer
  middleware and checks accepted image/video formats and the image count limit.
- `test/mongo.integration.test.js` performs real product and subscriber
  persistence checks when `MONGODB_TEST_URL` points to a database whose name
  contains `test`. It is skipped otherwise, and removes the test records after
  running.
- `test/promotions.test.js` contains the existing promotion and Mongoose
  validation checks.

Each test follows the Arrange–Act–Assert pattern: prepare the inputs and any
database stub, call the function or app route, then assert on its status,
response, or database arguments. Database methods are restored after each stub
so tests do not affect one another. To add a case, test one expected behavior
and one relevant edge case, then run `npm test`.

The MongoDB test is the only test that needs a service. Run it with an
isolated test database by setting `MONGODB_TEST_URL` before `npm test`, for
example `MONGODB_TEST_URL=mongodb://127.0.0.1:27017/kirikita_test npm test`.
The suite never reads the application's `.env` connection string. Email
generation, upload middleware, and the complete authentication flow are tested
with test doubles, so they do not send real email or require production
credentials.

## Environment Variables

Create a .env file in the backend directory with the following variables:

```env
PORT=5001
MONGODB_URL=your_mongodb_atlas_connection_string
```

## MongoDB Atlas Setup

1. Create or select a MongoDB Atlas cluster.
2. Create a database user with a strong password.
3. Configure network access so your local machine can connect.
4. Copy the connection string from Atlas and place it in the MONGODB_URL value.
5. Restart the backend after updating the environment file.

> Never commit the .env file. If your password contains special characters, URL-encode them in the connection string.

## Database Models

### User Model

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| name | String | Yes | Trimmed |
| email | String | Yes | Unique, lowercase, trimmed |
| age | Number | No | Minimum value 1 |
| createdAt | Date | Auto | Timestamp |
| updatedAt | Date | Auto | Timestamp |

### Product Model

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| name | String | Yes | Trimmed |
| description | String | Yes | Trimmed |
| price | Number | Yes | Minimum value 0 |
| category | String | Yes | Trimmed |
| stock | Number | Yes | Minimum value 0, default 0 |
| isavail | Boolean | Yes | Availability flag |
| promotion | Object | No | Optional percentage discount (1–99) with required start and end dates |
| createdAt | Date | Auto | Timestamp |
| updatedAt | Date | Auto | Timestamp |

Promotions are active from their start time up to, but not including, their end time. The public product API returns the discounted XAF price while active, and order creation recalculates and snapshots that price on the server.

### Order Model

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| user | ObjectId | Yes | References the User model |
| products | Array | Yes | Contains ordered product entries |
| products[].product | ObjectId | Yes | References the Product model |
| products[].quantity | Number | Yes | Minimum 1, default 1 |
| products[].price | Number | Yes | Minimum 0 |
| totalAmount | Number | Yes | Minimum 0 |
| status | String | No | Enum: pending, confirmed, shipped, delivered, cancelled |
| shippingAddress.address | String | Yes | Trimmed |
| shippingAddress.city | String | Yes | Trimmed |
| shippingAddress.state | String | Yes | Trimmed |
| shippingAddress.pincode | String | Yes | Trimmed |
| paymentMethod | String | Yes | Enum: COD, Simulated |
| paymentStatus | String | No | Enum: pending, paid, failed |
| createdAt | Date | Auto | Timestamp |
| updatedAt | Date | Auto | Timestamp |

## Model Relationships

The orders collection links to users and products through MongoDB ObjectId references. The order controller uses Mongoose populate on the user field and the products.product field so the API can return richer order payloads.

## API Endpoints

### Roles and permissions

Each account stores one role: `admin`, `agent`, or `client`. Public
registration always creates a `client`; an administrator assigns staff roles
from the user management screen. Role checks run on the API for every request,
so hiding a page in the frontend is not the security boundary.

| Capability | Admin | Agent | Client |
| --- | --- | --- | --- |
| Manage users and assign roles | Yes | No | No |
| Create, edit, delete products | Yes | No | No |
| Read admin product catalog | Yes | Yes | No |
| Read and update all orders | Yes | Yes | No |
| Create or delete admin orders | Yes | No | No |
| Update fulfillment status | Yes | Yes, in sequence | No |
| Statistics and storefront settings | Yes | No | No |
| Public shop, own orders and reviews | Yes | Yes | Yes |

Agents can change only fulfillment status, following
`pending -> confirmed -> shipped -> delivered` (cancellation is allowed from
pending or confirmed). Administrators can make other order edits.

For the initial rollout, the configured `ADMIN_EMAIL` (falling back to
`MAIL_USER`) remains an administrator while existing accounts are migrated.
Other existing staff accounts must be assigned a role once, for example with
MongoDB: `db.users.updateMany({email: {$in: ["admin2@example.com"]}}, {$set: {role: "admin"}})`.
After migration, additional administrators and agents can be managed in the
Users screen. A regular self-registration cannot choose its own role.

### Users

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /users | Create a user |
| GET | /users | Get all users |
| GET | /users/:id | Get a user by ID |
| PUT | /users/:id | Update a user |
| DELETE | /users/:id | Delete a user |

### Products

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /products | Create a product |
| GET | /products | Get all products |
| GET | /products/:id | Get a product by ID |
| PUT | /products/:id | Update a product |
| DELETE | /products/:id | Delete a product |

### Orders

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /orders | Create an order |
| GET | /orders | Get all orders |
| GET | /orders/:id | Get an order by ID |
| PUT | /orders/:id | Update an order |
| DELETE | /orders/:id | Delete an order |

## Request Examples

### Create User

```json
{
  "name": "jaswanth",
  "email": "jaswanth@example.com",
  "age": 28
}
```

### Create Product

```json
{
  "name": "Wireless Headphones",
  "description": "Noise-cancelling Bluetooth headphones",
  "price": 499,
  "category": "Electronics",
  "stock": 20,
  "isavail": true
}
```

### Create Order

```json
{
  "user": "64f1c5d2e4b0a1b2c3d4e5f6",
  "products": [
    {
      "product": "64f1c5d2e4b0a1b2c3d4e5f7",
      "quantity": 2,
      "price": 499
    }
  ],
  "totalAmount": 998,
  "status": "pending",
  "shippingAddress": {
    "address": "123 Main Street",
    "city": "Vijayawada",
    "state": "Andhra Pradesh",
    "pincode": "520010"
  },
  "paymentMethod": "COD",
  "paymentStatus": "pending"
}
```

## Response Examples

Successful create or update calls return a JSON payload shaped like this:

```json
{
  "success": true,
  "data": {
    "_id": "64f1c5d2e4b0a1b2c3d4e5f6",
    "name": "jaswanth"
  }
}
```

List endpoints return a similar structure with a count field:

```json
{
  "success": true,
  "count": 3,
  "data": []
}
```

## Order Population

The order list and detail routes populate the related user and product documents so each order includes the resolved customer and product information.

## Validation and Error Handling

The backend relies on Mongoose validation and the controller error handling. Common validation rules include:

- required strings for user and product core fields
- minimum numeric values for price, stock, quantity, and total amount
- enum values for order status, payment method, and payment status
- duplicate email handling through the unique constraint on the user email field

Error responses return a JSON message field when validation or lookup fails.

## Running Backend

```bash
npm run dev
```

The server starts on port 5001 by default, or the value provided in the PORT environment variable.

## API Testing

You can test the API manually with tools such as Postman or curl. The frontend already consumes the same REST endpoints when you run the full application.

## Security Notes

- Keep the .env file local and uncommitted.
- Never expose the MongoDB connection string in public repositories.
- The current implementation does not include authentication or role-based authorization.
