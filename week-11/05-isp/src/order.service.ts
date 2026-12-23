import { Inject, Injectable } from "@nestjs/common";
import { InMemoryOrderStore } from "./adapters";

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

/*
 * ISP fix (05-isp):
 * The 04-lsp repository contract combined save() and findAll().
 * That made one large contract used by all kinds of clients.
 *
 * These two small contracts keep read and write operations separate.
 */
export interface OrderReader {
  findAll(): Promise<Order[]>;
}

export interface OrderWriter {
  save(order: NewOrder): Promise<Order>;
}

export interface ReceiptNotifier {
  send(order: Order): Promise<void>;
}

export interface DiscountStrategy {
  discountFor(subtotal: number, input: OrderInput): number;
}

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
  validate(input: OrderInput) {
    if (!input.customerEmail?.includes("@"))
      throw new Error("Invalid email");
    if (!input.item?.trim())
      throw new Error("Item is required");
    if (!Number.isInteger(input.quantity) || input.quantity <= 0)
      throw new Error("Quantity must be positive");
    if (!Number.isFinite(input.unitPrice) || input.unitPrice <= 0)
      throw new Error("Price must be positive");
  }
}

@Injectable()
export class PricingService {
  constructor(
    @Inject(DISCOUNT_STRATEGY)
    private readonly discountStrategy: DiscountStrategy,
  ) {}

  total(input: OrderInput) {
    const subtotal = input.quantity * input.unitPrice;
    return subtotal - this.discountStrategy.discountFor(subtotal, input);
  }
}

@Injectable()
export class RegisterOrderService {
  /*
   * BAD in 04-lsp: the use case only writes an order, but it could be coupled
   * to a repository contract that also required list/read behavior.
   *
   * GOOD in 05-isp: a separate write contract communicates exactly what this
   * use case needs. DIP is taught in the next app; this app still uses the
   * concrete in-memory store to keep the ISP change easy to see.
   */
  constructor(
    private readonly validator: OrderValidator,
    private readonly pricing: PricingService,
    private readonly writer: InMemoryOrderStore,
    @Inject(RECEIPT_NOTIFIER)
    private readonly notifier: ReceiptNotifier,
  ) {}

  async execute(input: OrderInput) {
    this.validator.validate(input);

    const order = await this.writer.save({
      ...input,
      total: this.pricing.total(input),
    });

    await this.notifier.send(order);
    return order;
  }
}

@Injectable()
export class FindOrdersService {
  /*
   * ISP: this client needs only findAll(). It does not expose or depend on
   * create/save operations. The concrete store is intentionally unchanged;
   * abstraction-based DI belongs in the DIP example.
   */
  constructor(private readonly reader: InMemoryOrderStore) {}

  findAll(): Promise<Order[]> {
    return this.reader.findAll();
  }
}
