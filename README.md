# Cloud E-commerce Backend (Serverless)

## Tech Stack
- AWS Lambda
- API Gateway
- DynamoDB
- JWT Auth
- IAM Roles

## DynamoDB Tables (create in AWS Console)

1. **Users**
   - Partition key: `userId` (String)
   - Create a Global Secondary Index:
     - Name: `email-index`
     - Partition key: `email` (String)

2. **Products**
   - Partition key: `productId` (String)

3. **Cart**
   - Partition key: `cartId` (String)

4. **Orders**
   - Partition key: `orderId` (String)
   - GSI:
     - Name: `userId-index`
     - Partition key: `userId` (String)

## IAM Role for Lambda
Create an IAM Role with:
- AWSLambdaBasicExecutionRole
- AmazonDynamoDBFullAccess

Attach this role to all Lambda functions.

## Environment Variables for Lambda
Set these for each function:
- `JWT_SECRET` = some strong string
- `USERS_TABLE` = Users
- `PRODUCTS_TABLE` = Products
- `CART_TABLE` = Cart
- `ORDERS_TABLE` = Orders

## Lambda Functions & API Endpoints (example)

- POST `/auth/register` → `auth/register.handler`
- POST `/auth/login` → `auth/login.handler`
- GET `/products` → `products/getProducts.handler`
- GET `/products/{id}` → `products/getProductById.handler`
- POST `/products` → `products/createProduct.handler`
- GET `/cart` → `cart/getCart.handler`
- POST `/cart` → `cart/addToCart.handler`
- POST `/cart/remove` → `cart/removeFromCart.handler`
- POST `/orders` → `orders/placeOrder.handler`
- GET `/orders` → `orders/getOrders.handler`

Configure these in **API Gateway** and connect each route to respective Lambda.

Enable **CORS** for all routes.

## Local Installation
```bash
cd backend
npm install
```

To test a handler locally:
```bash
node -e "const h=require('./src/handlers/products/getProducts'); h.handler({}).then(r=>console.log(r))"
```

(Real usage will be via Lambda + API Gateway on AWS.)
