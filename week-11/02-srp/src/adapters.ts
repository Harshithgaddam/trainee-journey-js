import { Injectable } from "@nestjs/common";
import type {
  NewOrder,
  Order,
  OrderRepository,
  ReceiptNotifier,
} from "./order.service";
@Injectable()
export class InMemoryOrderRepository implements OrderRepository {
  private rows: Order[] = [];
  async save(order: NewOrder): Promise<Order> {
    const saved = { ...order, id: `order-${this.rows.length + 1}` };
    this.rows.push(saved);
    return saved;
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
