import { Module } from "@nestjs/common";
import {
  ConsoleReceiptNotifier,
  InMemoryOrderStore,
} from "./adapters";
import { OrdersController } from "./orders.controller";
import {
  BulkOrderDiscount,
  DISCOUNT_STRATEGY,
  FindOrdersService,
  OrderValidator,
  PricingService,
  RECEIPT_NOTIFIER,
  RegisterOrderService,
} from "./order.service";

@Module({
  controllers: [OrdersController],
  providers: [
    InMemoryOrderStore,
    OrderValidator,
    PricingService,
    RegisterOrderService,
    FindOrdersService,
    { provide: DISCOUNT_STRATEGY, useClass: BulkOrderDiscount },
    { provide: RECEIPT_NOTIFIER, useClass: ConsoleReceiptNotifier },
  ],
})
export class AppModule {}
