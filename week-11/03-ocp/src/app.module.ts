import { Module } from "@nestjs/common";
import { OrdersController } from "./orders.controller";
import { InMemoryOrderRepository, ConsoleReceiptNotifier } from "./adapters";
import {
  ORDER_REPOSITORY,
  RECEIPT_NOTIFIER,
  BulkOrderDiscount,
  OrderValidator,
  PricingService,
  RegisterOrderService,
  DISCOUNT_STRATEGY,
} from "./order.service";
@Module({
  controllers: [OrdersController],
  providers: [
    OrderValidator,
    PricingService,
    RegisterOrderService,
    { provide: DISCOUNT_STRATEGY, useClass: BulkOrderDiscount },
    { provide: ORDER_REPOSITORY, useClass: InMemoryOrderRepository },
    { provide: RECEIPT_NOTIFIER, useClass: ConsoleReceiptNotifier },
  ],
})
export class AppModule {}
