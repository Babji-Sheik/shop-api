export const typeDefs = /* GraphQL */ `
  type Product {
    id: Int!
    name: String!
    price: Int!
    createdAt: String!
  }

  type Query {
    health: String!
    products: [Product!]!
    product(id: Int!): Product
    searchProducts(q: String!): [Product!]!
  }

  input CreateProductInput {
    name: String!
    price: Int!
  }

  input UpdateProductInput {
    name: String
    price: Int
  }

  type Mutation {
    createProduct(input: CreateProductInput!): Product!
    updateProduct(id: Int!, input: UpdateProductInput!): Product!
    deleteProduct(id: Int!): Boolean!
  }
`;
