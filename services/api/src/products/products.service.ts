import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import {
  DynamoDBDocumentClient,
  GetCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { DDB } from "../dynamo/dynamo.module.js";

@Injectable()
export class ProductsService {
  constructor(@Inject(DDB) private readonly ddb: DynamoDBDocumentClient) {}

  async list(q?: string) {
    const response = await this.ddb.send(
      new QueryCommand({
        TableName: process.env.TABLE_NAME,
        IndexName: "gsi1",
        KeyConditionExpression: "gsi1pk = :partition",
        ExpressionAttributeValues: { ":partition": "PRODUCTS" },
      })
    );

    const items = (response.Items ?? []).filter(
      (item) =>
        !q || String(item.name).toLowerCase().includes(q.toLowerCase())
    );
    return items.map(toDto);
  }

  async get(id: string) {
    const response = await this.ddb.send(
      new GetCommand({
        TableName: process.env.TABLE_NAME,
        Key: { pk: `PRODUCT#${id}`, sk: "META" },
      })
    );
    if (!response.Item) throw new NotFoundException("Product not found");
    return toDto(response.Item);
  }
}

function toDto(item: Record<string, unknown>) {
  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    description: item.description,
    priceCents: item.priceCents,
    image: item.image,
    stock: item.stock,
  };
}
