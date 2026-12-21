import { Body, Controller, Post,Get } from "@nestjs/common";
import { RegisterOrderService, type OrderInput } from "./order.service";
@Controller("orders")
export class OrdersController {
  constructor(private readonly service: RegisterOrderService) {}
  @Post() register(@Body() input: OrderInput) {
    return this.service.execute(input);
  }

   @Get('/health')
  healthCheck() {
    return { status: 'ok' };
  }
}
