import { Module } from "@nestjs/common";
import { OrdersController } from "./orders.controller";
import {
  ORDER_REPOSITORY,
  RECEIPT_NOTIFIER,
  OrderValidator,
  PricingService,
  RegisterOrderService,
} from "./order.service";
import { InMemoryOrderRepository, ConsoleReceiptNotifier } from "./adapters";
@Module({
  controllers: [OrdersController],
  providers: [
    OrderValidator,
    PricingService,
    RegisterOrderService,
    { provide: ORDER_REPOSITORY, useClass: InMemoryOrderRepository },
    { provide: RECEIPT_NOTIFIER, useClass: ConsoleReceiptNotifier },
  ],
})
export class AppModule {}
