import { Controller, Get, Param, Query } from "@nestjs/common";
import {
  productSearchSchema,
  type ProductSearchQuery,
} from "@shopnest/shared/product-search";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { ProductsService } from "./products.service.js";

@Controller("products")
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(
    @Query(new ZodValidationPipe(productSearchSchema))
    query: ProductSearchQuery
  ) {
    return this.products.list(query.q);
  }

  @Get(":id")
  get(@Param("id") id: string) {
    return this.products.get(id);
  }
}
