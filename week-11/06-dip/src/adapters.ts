import { Injectable } from "@nestjs/common";
import type {
  NewOrder,
  Order,
  OrderReader,
  OrderWriter,
  ReceiptNotifier,
} from "./order.service";

/*
 * DIP adapter: this low-level implementation depends on the high-level
 * reader/writer contracts, instead of the high-level services depending on it.
 */
@Injectable()
export class InMemoryOrderStore implements OrderReader, OrderWriter {
  private readonly rows: Order[] = [];

  async save(order: NewOrder): Promise<Order> {
    if (!Number.isFinite(order.total) || order.total < 0)
      throw new Error("Invalid total");

    const saved = { ...order, id: `mem-${this.rows.length + 1}` };
    this.rows.push(saved);
    return saved;
  }

  async findAll(): Promise<Order[]> {
    return this.rows.map((order) => ({ ...order }));
  }
}

/*
 * Second implementation demonstrates that replacing storage does not require
 * changing any use-case service or HTTP controller.
 */
@Injectable()
export class AlternativeOrderStore implements OrderReader, OrderWriter {
  private readonly rows: Order[] = [];

  async save(order: NewOrder): Promise<Order> {
    if (!Number.isFinite(order.total) || order.total < 0)
      throw new Error("Invalid total");

    const saved = { ...order, id: `alternative-${this.rows.length + 1}` };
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
