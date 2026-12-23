# 06 - Dependency Inversion Principle

This app continues `05-isp`.

## What was bad in 05-isp

ISP was added by splitting reader and writer contracts, but the use-case
services still had concrete storage dependencies. A storage implementation
change could therefore influence high-level policy.

## What changed for DIP

- `RegisterOrderService` depends on `OrderWriter`, not `InMemoryOrderStore`.
- `FindOrdersService` depends on `OrderReader`, not `InMemoryOrderStore`.
- NestJS runtime `Symbol` tokens resolve both abstractions.
- `InMemoryOrderStore` and `AlternativeOrderStore` are low-level adapters.
- `app.module.ts` is the composition root that selects the implementation.

Change `selectedStore` in `app.module.ts` to swap implementations:

```ts
const selectedStore = AlternativeOrderStore;
```

No service or controller edit is required.

The reader and writer tokens use `useExisting`, so both point to the same
selected store instance. Reads and writes then share the same data.

## Run

```sh
npm install
npm run start:dev
```

```sh
curl -X POST http://localhost:3000/orders ^
  -H "Content-Type: application/json" ^
  -d "{\"customerEmail\":\"learner@example.com\",\"item\":\"Book\",\"quantity\":12,\"unitPrice\":10}"

curl http://localhost:3000/orders
```
