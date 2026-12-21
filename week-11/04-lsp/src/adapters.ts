import { Inject, Injectable } from "@nestjs/common";
import {
  OrderRepository,
  type NewOrder,
  type Order,
  type ReceiptNotifier,
} from "./order.service";
// BEFORE (03-ocp): repository was an interface port with one in-memory adapter. CHANGE: implementations share an enforceable base contract.
export const ORDER_WRITER = Symbol("ORDER_WRITER");
export interface OrderWriter {
  insert(order: NewOrder): Promise<Order>;
  findAll(): Promise<Order[]>;
}
@Injectable()
export class InMemoryOrderRepository extends OrderRepository {
  private rows: Order[] = [];
  async save(o: NewOrder): Promise<Order> {
    this.assertTotal(o);
    const saved = { ...o, id: `mem-${this.rows.length + 1}` };
    this.rows.push(saved);
    return saved;
  }
  async findAll(): Promise<Order[]> {
    return [...this.rows];
  }
  private assertTotal(o: NewOrder) {
    if (!Number.isFinite(o.total) || o.total < 0)
      throw new Error("Invalid total");
  }
}
// Alternate subtype suitable for switching to a SQL/ORM writer. It must preserve the same promises (LSP).
@Injectable()
export class SqlOrderRepository extends OrderRepository {
  constructor(@Inject(ORDER_WRITER) private readonly writer: OrderWriter) {
    super();
  }
  async save(o: NewOrder): Promise<Order> {
    if (!Number.isFinite(o.total) || o.total < 0)
      throw new Error("Invalid total");
    const saved = await this.writer.insert(o);
    if (
      !saved.id ||
      saved.total !== o.total ||
      saved.customerEmail !== o.customerEmail ||
      saved.item !== o.item
    )
      throw new Error("Writer violated repository contract");
    return saved;
  }
  findAll(): Promise<Order[]> {
    return this.writer.findAll();
  }
}
// Local fake SQL writer lets the complete app run without a real database.
@Injectable()
export class MemoryOrderWriter implements OrderWriter {
  private rows: Order[] = [];
  async insert(o: NewOrder): Promise<Order> {
    const saved = { ...o, id: `sql-${this.rows.length + 1}` };
    this.rows.push(saved);
    return saved;
  }
  async findAll(): Promise<Order[]> {
    return [...this.rows];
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
