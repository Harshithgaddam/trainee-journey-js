import { Body, Controller, Get, Post } from "@nestjs/common";
import {
  FindOrdersService,
  RegisterOrderService,
  type OrderInput,
} from "./order.service";

@Controller("orders")
export class OrdersController {
  constructor(
    private readonly registerService: RegisterOrderService,
    private readonly findOrdersService: FindOrdersService,
  ) {}

  @Post()
  register(@Body() input: OrderInput) {
    return this.registerService.execute(input);
  }

  @Get()
  findAll() {
    return this.findOrdersService.findAll();
  }

  @Get("health")
  healthCheck() {
    return { status: "ok" };
  }
}
