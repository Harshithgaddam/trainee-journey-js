import { Inject, Injectable } from "@nestjs/common";
export interface OrderInput {
  customerEmail: string;
  item: string;
  quantity: number;
  unitPrice: number;
}
export interface Order extends OrderInput {
  id: string;
  total: number;
}
export type NewOrder = Omit<Order, "id">;
export interface OrderRepository {
  save(order: NewOrder): Promise<Order>;
}
export interface ReceiptNotifier {
  send(order: Order): Promise<void>;
}
export const ORDER_REPOSITORY = Symbol("ORDER_REPOSITORY");
export const RECEIPT_NOTIFIER = Symbol("RECEIPT_NOTIFIER");

// Extracted from the God Service: validation now has one reason to change (SRP).
@Injectable()
export class OrderValidator {
  validate(o: OrderInput) {
    if (!o.customerEmail?.includes("@")) throw new Error("Invalid email");
    if (!o.item?.trim()) throw new Error("Item is required");
    if (!Number.isInteger(o.quantity) || o.quantity <= 0)
      throw new Error("Quantity must be positive");
    if (!Number.isFinite(o.unitPrice) || o.unitPrice <= 0)
      throw new Error("Price must be positive");
  }
}
// Extracted pricing responsibility. The discount branch intentionally remains fixed until app 03.
@Injectable()
export class PricingService {
  total(o: OrderInput) {
    const subtotal = o.quantity * o.unitPrice;
    return subtotal - (o.quantity >= 10 ? subtotal * 0.1 : 0);
  }
}
// BEFORE: the God Service wrote storage directly and sent email inline. CHANGE: interfaces/tokens isolate both I/O concerns.
@Injectable()
export class RegisterOrderService {
  constructor(
    private readonly validator: OrderValidator,
    private readonly pricing: PricingService,
    @Inject(ORDER_REPOSITORY) private readonly repo: OrderRepository,
    @Inject(RECEIPT_NOTIFIER) private readonly notifier: ReceiptNotifier,
  ) {}
  async execute(input: OrderInput) {
    this.validator.validate(input);
    const order = await this.repo.save({
      ...input,
      total: this.pricing.total(input),
    });
    await this.notifier.send(order);
    return order;
  }
}
