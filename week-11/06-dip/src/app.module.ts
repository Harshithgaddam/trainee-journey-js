import { Module, type Provider } from "@nestjs/common";
import {
  AlternativeOrderStore,
  ConsoleReceiptNotifier,
  InMemoryOrderStore,
} from "./adapters";
import { OrdersController } from "./orders.controller";
import {
  BulkOrderDiscount,
  DISCOUNT_STRATEGY,
  FindOrdersService,
  ORDER_READER,
  ORDER_WRITER,
  OrderValidator,
  PricingService,
  RECEIPT_NOTIFIER,
  RegisterOrderService,
} from "./order.service";

/*
 * Composition root:
 * Change selectedStore to switch the low-level implementation.
 * The use cases and controller do not need to change.
 *
 * useExisting maps both abstractions to one selected store instance, ensuring
 * findAll() and save() always access the same data collection.
 */
const selectedStore = InMemoryOrderStore;

const storeProviders: Provider[] = [
  selectedStore,
  { provide: ORDER_READER, useExisting: selectedStore },
  { provide: ORDER_WRITER, useExisting: selectedStore },
];

@Module({
  controllers: [OrdersController],
  providers: [
    ...storeProviders,
    AlternativeOrderStore,
    OrderValidator,
    PricingService,
    RegisterOrderService,
    FindOrdersService,
    { provide: DISCOUNT_STRATEGY, useClass: BulkOrderDiscount },
    { provide: RECEIPT_NOTIFIER, useClass: ConsoleReceiptNotifier },
  ],
})
export class AppModule {}
