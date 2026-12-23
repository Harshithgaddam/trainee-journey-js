import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000, "0.0.0.0");
  console.log("06-dip API listening at http://localhost:3000");
}

void bootstrap();
