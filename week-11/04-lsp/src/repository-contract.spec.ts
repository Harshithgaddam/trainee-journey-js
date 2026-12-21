import {
  InMemoryOrderRepository,
  MemoryOrderWriter,
  SqlOrderRepository,
} from "./adapters";
import type { NewOrder, OrderRepository } from "./order.service";

// Apply one behavioral contract to each subtype; matching signatures alone would not prove LSP.
async function contract(repository: OrderRepository) {
  const order: NewOrder = {
    customerEmail: "a@example.com",
    item: "Book",
    quantity: 2,
    unitPrice: 8,
    total: 16,
  };
  const saved = await repository.save(order);
  if (
    !saved.id ||
    saved.total !== 16 ||
    saved.item !== "Book" ||
    saved.customerEmail !== order.customerEmail
  )
    throw new Error("save contract failed");
  const orders = await repository.findAll();
  if (
    orders.length !== 1 ||
    orders[0].id !== saved.id ||
    orders[0].total !== order.total
  )
    throw new Error("findAll contract failed");
  let rejected = false;
  try {
    await repository.save({ ...order, total: Number.NaN });
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("invalid totals must be rejected");
}
void (async () => {
  await contract(new InMemoryOrderRepository());
  await contract(new SqlOrderRepository(new MemoryOrderWriter()));
  console.log("Both repository subtypes satisfy the LSP contract.");
})();
