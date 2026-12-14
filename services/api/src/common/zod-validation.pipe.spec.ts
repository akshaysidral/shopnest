import { BadRequestException } from "@nestjs/common";
import { productSearchSchema } from "@shopnest/shared/product-search";
import { ZodValidationPipe } from "./zod-validation.pipe.js";

describe("ZodValidationPipe", () => {
  const pipe = new ZodValidationPipe(productSearchSchema);

  it("returns parsed data for a valid shared schema", () => {
    expect(pipe.transform({ q: "boots" })).toEqual({ q: "boots" });
    expect(pipe.transform({})).toEqual({});
  });

  it("rejects values that do not match the shared schema", () => {
    expect(() => pipe.transform({ q: 42 })).toThrow(BadRequestException);
  });
});
