# Week 11 — NestJS SOLID progression

Four independent NestJS applications implement the same order-registration scenario. Each step starts from the previous application's design and adds one principle:

1. `01-bad-god-service` — validation, pricing, persistence, and email in one deliberately bad service.
2. `02-srp` — extracts those responsibilities while keeping behavior the same.
3. `03-ocp` — builds on SRP and replaces the fixed discount rule with injectable strategies.
4. `04-lsp` — builds on OCP and makes repository implementations interchangeable under a tested behavioral contract.
5. `05-isp` — continues the order example and splits the combined repository contract into segregated reader and writer contracts.
6. `06-dip` — builds on ISP and makes the use cases depend on reader/writer abstractions with replaceable Nest providers.

## Run an application

From one app folder run `npm install`, then `npm run start:dev`. Each app uses in-memory database/email adapters, so no external services are required. `POST /orders` accepts `{ "customerEmail": "learner@example.com", "item": "Book", "quantity": 12, "unitPrice": 10 }`.

The root project already contains Nest dependencies; each folder is nevertheless an independent Nest application and declares its own package metadata. Install dependencies from within each app folder to run it independently.

## ISP and DIP example

In `05-isp`, the combined repository contract is split into `OrderReader` and
`OrderWriter`. `06-dip` builds on that separation and injects the abstractions
through Nest symbols, allowing `selectedStore` in `app.module.ts` to be swapped
without changing the use cases or controller.
