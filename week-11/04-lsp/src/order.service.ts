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
// Shared behavioral contract: save preserves order data, assigns an ID, and rejects negative/non-finite totals.
export abstract class OrderRepository {
  abstract save(order: NewOrder): Promise<Order>;
  abstract findAll(): Promise<Order[]>;
}
export interface ReceiptNotifier {
  send(order: Order): Promise<void>;
}
export interface DiscountStrategy {
  discountFor(subtotal: number, input: OrderInput): number;
}
export const ORDER_REPOSITORY = Symbol("ORDER_REPOSITORY");
export const RECEIPT_NOTIFIER = Symbol("RECEIPT_NOTIFIER");
export const DISCOUNT_STRATEGY = Symbol("DISCOUNT_STRATEGY");
@Injectable()
export class BulkOrderDiscount implements DiscountStrategy {
  discountFor(subtotal: number, input: OrderInput) {
    return input.quantity >= 10 ? subtotal * 0.1 : 0;
  }
}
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
@Injectable()
export class PricingService {
  constructor(
    @Inject(DISCOUNT_STRATEGY) private readonly strategy: DiscountStrategy,
  ) {}
  total(o: OrderInput) {
    const subtotal = o.quantity * o.unitPrice;
    return subtotal - this.strategy.discountFor(subtotal, o);
  }
}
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

  findAll(): Promise<Order[]> {
    return this.repo.findAll();
  }
}
