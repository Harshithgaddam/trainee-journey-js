import { Body, Controller, Post,Get } from "@nestjs/common";
import { OrderService, type OrderInput } from "./order.service";

@Controller("orders")
export class OrdersController {
  constructor(private readonly orders: OrderService) {}
  @Post() register(@Body() input: OrderInput) {
    return this.orders.register(input);
  }

  @Get('/health')
  healthCheck() {
    return { status: 'ok' };
  }
}
