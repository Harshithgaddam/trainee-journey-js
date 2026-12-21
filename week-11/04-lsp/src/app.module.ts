import { Module } from "@nestjs/common";
import { OrdersController } from "./orders.controller";
import {
  BulkOrderDiscount,
  DISCOUNT_STRATEGY,
  OrderValidator,
  PricingService,
  RegisterOrderService,
  ORDER_REPOSITORY,
  RECEIPT_NOTIFIER,
} from "./order.service";
import {
  ConsoleReceiptNotifier,
  InMemoryOrderRepository,
  SqlOrderRepository,
  ORDER_WRITER,
  MemoryOrderWriter,
} from "./adapters";
@Module({
  controllers: [OrdersController],
  providers: [
    OrderValidator,
    PricingService,
    RegisterOrderService,
    { provide: DISCOUNT_STRATEGY, useClass: BulkOrderDiscount },
    { provide: ORDER_WRITER, useClass: MemoryOrderWriter },
    { provide: ORDER_REPOSITORY, useClass: SqlOrderRepository },
    { provide: RECEIPT_NOTIFIER, useClass: ConsoleReceiptNotifier },
    InMemoryOrderRepository,
  ],
})
export class AppModule {}
