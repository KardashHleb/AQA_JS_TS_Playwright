# AQA JS/TS Playwright: Restful Booker API tests

API test automation for [Restful Booker](https://restful-booker.herokuapp.com/), a public sandbox API for
practising API testing. Built with Playwright Test and TypeScript.

API documentation: https://restful-booker.herokuapp.com/apidoc/index.html

## Tech stack

- [Playwright Test](https://playwright.dev/docs/api-testing) as the test runner and HTTP client (`request` fixture)
- TypeScript in strict mode
- [zod](https://zod.dev/) for response schema validation (types are inferred from schemas)
- [@faker-js/faker](https://fakerjs.dev/) for random test data
- ESLint (`typescript-eslint`, `eslint-plugin-playwright`) and Prettier
- GitHub Actions workflow (manual run only: Actions tab, "API tests", "Run workflow")

## Getting started

Requirements: Node.js 22 or newer.

```bash
npm ci
npm test
```

No browsers are needed: the suite is API only.

Configuration is optional. Defaults point to the public sandbox. To override them, copy `.env.example` to `.env`:

| Variable         | Default                                |
| ---------------- | -------------------------------------- |
| `BASE_URL`       | `https://restful-booker.herokuapp.com` |
| `ADMIN_USERNAME` | `admin`                                |
| `ADMIN_PASSWORD` | `password123`                          |

## Scripts

| Command                   | Description                             |
| ------------------------- | --------------------------------------- |
| `npm test`                | Run all tests                           |
| `npm run test:smoke`      | Run tests tagged `@smoke`               |
| `npm run test:regression` | Run tests tagged `@regression`          |
| `npm run test:bugs`       | Run only tests that document known bugs |
| `npm run report`          | Open the last HTML report               |
| `npm run lint`            | Lint the code                           |
| `npm run typecheck`       | Type-check the code                     |
| `npm run format`          | Format the code with Prettier           |

## Project structure

```
src/
  api/          API clients: AuthClient, BookingClient
  config/       Environment configuration
  data/         Test data factories
  fixtures/     Playwright fixtures: clients, auth token, booking with automatic cleanup
  schemas/      zod schemas and inferred types
tests/
  api/          Test specs grouped by endpoint
```

### Design notes

- Tests do not call `request` directly. They use API clients, so endpoints and auth handling live in one place.
- Every test creates its own data through the `createdBooking` fixture and deletes it afterwards.
  Tests are independent and run in parallel.
- Every response body is validated against a strict zod schema, so unexpected or missing fields fail the test.
- Both auth methods supported by the API are covered: `token` cookie and HTTP Basic auth.

## Coverage

| Endpoint               | Covered scenarios                                                              |
| ---------------------- | ------------------------------------------------------------------------------ |
| `GET /ping`            | Health check                                                                   |
| `POST /auth`           | Valid credentials, invalid credentials, token uniqueness                       |
| `GET /booking`         | List, filter by name, empty result                                             |
| `GET /booking/{id}`    | Existing and non-existent booking                                              |
| `POST /booking`        | Valid booking, optional fields, missing required fields, invalid values        |
| `PUT /booking/{id}`    | Update with token and Basic auth, no auth, invalid token, non-existent booking |
| `PATCH /booking/{id}`  | Partial update, nested fields, no auth                                         |
| `DELETE /booking/{id}` | Delete, no auth, status code, repeated delete                                  |

## Known bugs

Restful Booker contains intentional bugs. Tests for them assert the correct (expected) behaviour and are marked
with `test.fail()` and the `@bug` tag. The suite stays green while the bug exists; if a bug is fixed, its test
starts failing as a signal to remove the `test.fail()` mark.

| ID      | Endpoint               | Expected                        | Actual                                     |
| ------- | ---------------------- | ------------------------------- | ------------------------------------------ |
| BUG-001 | `GET /ping`            | 200 OK                          | 201 Created                                |
| BUG-002 | `POST /auth`           | 401 for invalid credentials     | 200 OK with `{"reason":"Bad credentials"}` |
| BUG-003 | `POST /booking`        | 400 for missing fields          | 500 Internal Server Error                  |
| BUG-004 | `POST /booking`        | 400 for checkout before checkin | Booking is created                         |
| BUG-005 | `POST /booking`        | 400 for negative price          | Booking is created                         |
| BUG-006 | `POST /booking`        | 400 for non-numeric price       | Booking is created with `null` price       |
| BUG-007 | `POST /booking`        | 400 for invalid date            | Booking is created with `0NaN-aN-aN`       |
| BUG-008 | `POST /booking`        | 400 for empty first name        | Booking is created                         |
| BUG-009 | `PUT /booking/{id}`    | 404 for non-existent booking    | 405 Method Not Allowed                     |
| BUG-010 | `DELETE /booking/{id}` | 204 No Content (or 200)         | 201 Created                                |
| BUG-011 | `DELETE /booking/{id}` | 404 for already deleted         | 405 Method Not Allowed                     |

## Notes

Restful Booker is a free shared sandbox. Please do not use it for load testing.
