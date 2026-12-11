# ShopNest API

The NestJS API is an npm workspace. Run commands from the repository root:

```sh
npm run build --workspace=api
npm run start:dev --workspace=api
npm test --workspace=api
```

The local server listens on port 3001 by default. Swagger is available at
<http://localhost:3001/docs>. The Lambda handler is exported from
`src/lambda.ts`.
