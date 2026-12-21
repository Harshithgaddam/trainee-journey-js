import { Injectable } from "@nestjs/common";

export interface OrderInput {
  customerEmail: string;
  item: string;
  quantity: number;
  unitPrice: number;
}
export interface OrderRecord extends OrderInput {
  id: string;
  total: number;
}

// Intentionally violates SRP and OCP: validation, business policy, database access, and email all live here.
@Injectable()
export class OrderService {
  private readonly rows: OrderRecord[] = [];

  async register(input: OrderInput): Promise<OrderRecord> {
    // Validation policy is embedded in the same class as every other concern.
    if (!input.customerEmail?.includes("@")) throw new Error("Invalid email");
    if (!input.item?.trim()) throw new Error("Item is required");
    if (!Number.isInteger(input.quantity) || input.quantity <= 0)
      throw new Error("Quantity must be positive");
    if (!Number.isFinite(input.unitPrice) || input.unitPrice <= 0)
      throw new Error("Price must be positive");

    // Fixed discount rule means a new policy requires editing this class (OCP violation).
    const subtotal = input.quantity * input.unitPrice;
    const total = subtotal - (input.quantity >= 10 ? subtotal * 0.1 : 0);
    // Fake DB write and email send are deliberately mixed into the use case (SRP violation).
    const saved = { ...input, id: `order-${this.rows.length + 1}`, total };
    this.rows.push(saved);
    console.log(
      `[fake email] To ${saved.customerEmail}: order ${saved.id} total $${saved.total.toFixed(2)}`,
    );
    return saved;
  }
}
