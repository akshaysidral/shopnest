import { Global, Module } from "@nestjs/common";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

export const DDB = Symbol("DDB");

@Global()
@Module({
  providers: [
    {
      provide: DDB,
      useFactory: () => DynamoDBDocumentClient.from(new DynamoDBClient({})),
    },
  ],
  exports: [DDB],
})
export class DynamoModule {}
