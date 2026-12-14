import { BadRequestException, PipeTransform } from "@nestjs/common";
import { z } from "zod";
import type { ZodType } from "zod";

export class ZodValidationPipe implements PipeTransform<unknown> {
  constructor(private readonly schema: ZodType) {}

  transform(value: unknown): unknown {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException(z.treeifyError(result.error));
    }
    return result.data;
  }
}
