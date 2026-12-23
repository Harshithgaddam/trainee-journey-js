import { Injectable } from "@nestjs/common";
import type {
  NewOrder,
  Order,
  OrderReader,
  OrderWriter,
  ReceiptNotifier,
} from "./order.service";


@Injectable()
export class InMemoryOrderStore implements OrderReader, OrderWriter {
  private readonly rows: Order[] = [];

  async save(order: NewOrder): Promise<Order> {
    if (!Number.isFinite(order.total) || order.total < 0)
      throw new Error("Invalid total");

    const saved = { ...order, id: `order-${this.rows.length + 1}` };
    this.rows.push(saved);
    return saved;
  }

  async findAll(): Promise<Order[]> {
    return this.rows.map((order) => ({ ...order }));
  }
}

@Injectable()
export class ConsoleReceiptNotifier implements ReceiptNotifier {
  async send(order: Order) {
    console.log(
      `[fake email] To ${order.customerEmail}: order ${order.id} total $${order.total.toFixed(2)}`,
    );
  }
}
