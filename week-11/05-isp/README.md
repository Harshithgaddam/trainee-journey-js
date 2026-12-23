# 05 - Interface Segregation Principle

This app continues `04-lsp` and adds only the ISP change.

## What was bad in 04-lsp

The repository contract combined write and read behavior:

- `save()`
- `findAll()`

Even a client that needed only one operation was connected to the combined
repository shape.

## What changed for ISP

The combined contract is split into:

- `OrderWriter.save()` for registration
- `OrderReader.findAll()` for listing

`RegisterOrderService` owns the write use case and `FindOrdersService` owns the
read use case. The store still implements both contracts because it provides
both capabilities.

This folder does not yet introduce DIP. The next folder, `06-dip`, replaces
concrete store dependencies with abstractions and swaps the implementation.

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
