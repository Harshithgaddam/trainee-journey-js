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

// ISP contracts are preserved from 05-isp.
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

/*
 * DIP runtime tokens:
 * TypeScript interfaces do not exist after compilation, so Nest must resolve
 * them with stable Symbol keys instead of interface names.
 */
export const ORDER_READER = Symbol("ORDER_READER");
export const ORDER_WRITER = Symbol("ORDER_WRITER");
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
   * BAD in 05-isp:
   * Although the contracts were split, RegisterOrderService could still name
   * the concrete in-memory store in its constructor.
   *
   * GOOD in 06-dip:
   * The high-level use case depends on the OrderWriter abstraction.
   * It no longer knows whether the implementation is memory, SQL, or external.
   */
  constructor(
    private readonly validator: OrderValidator,
    private readonly pricing: PricingService,
    @Inject(ORDER_WRITER) private readonly writer: OrderWriter,
    @Inject(RECEIPT_NOTIFIER) private readonly notifier: ReceiptNotifier,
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
   * DIP: the read use case depends on OrderReader, not a repository or store
   * implementation. Nest injects the selected low-level adapter by symbol.
   */
  constructor(
    @Inject(ORDER_READER) private readonly reader: OrderReader,
  ) {}

  findAll(): Promise<Order[]> {
    return this.reader.findAll();
  }
}
