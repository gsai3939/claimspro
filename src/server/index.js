// server/index.js
const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const cors = require('cors');
const bodyParser = require('body-parser');
const { faker } = require('@faker-js/faker');

const PORT = 8080;

// --- in-memory store ---
let CLAIMS = Array.from({ length: 30 }).map((_, i) => ({
  id: String(i + 1),
  policyNumber: faker.string.alphanumeric(10).toUpperCase(),
  claimantName: faker.person.fullName(),
  amount: Number(faker.finance.amount({ min: 50, max: 5000, dec: 2 })),
  status: faker.helpers.arrayElement(['OPEN', 'REVIEW', 'APPROVED', 'REJECTED']),
  description: faker.lorem.sentence(),
  createdAt: new Date(faker.date.recent({ days: 60 })).toISOString(),
}));

// --- schema ---
const typeDefs = /* GraphQL */ `
  scalar DateTime

  type Claim {
    id: ID!
    policyNumber: String!
    claimantName: String!
    amount: Float!
    status: String!
    description: String
    createdAt: DateTime!
  }

  type PageClaim {
    items: [Claim!]!
    total: Int!
  }

  input ClaimInput {
    policyNumber: String
    claimantName: String
    amount: Float
    description: String
    status: String
  }

  type Query {
    claims(q: String, status: String, offset: Int = 0, limit: Int = 25): PageClaim!
    claim(id: ID!): Claim
  }

  type Mutation {
    createClaim(input: ClaimInput!): Claim!
    updateClaim(id: ID!, input: ClaimInput!): Claim!
    changeStatus(id: ID!, status: String!): Claim!
  }
`;

// --- resolvers ---
const resolvers = {
  Query: {
    claims: (_, { q, status, offset = 0, limit = 25 }) => {
      let data = CLAIMS;
      if (q) {
        const s = q.toLowerCase();
        data = data.filter(
          (c) =>
            c.policyNumber.toLowerCase().includes(s) ||
            c.claimantName.toLowerCase().includes(s)
        );
      }
      if (status) data = data.filter((c) => c.status === status);
      const total = data.length;
      return { items: data.slice(offset, offset + limit), total };
    },
    claim: (_, { id }) => CLAIMS.find((c) => c.id === id) || null,
  },
  Mutation: {
    createClaim: (_, { input }) => {
      const newClaim = {
        id: String(CLAIMS.length ? Number(CLAIMS[CLAIMS.length - 1].id) + 1 : 1),
        policyNumber: input.policyNumber || faker.string.alphanumeric(10).toUpperCase(),
        claimantName: input.claimantName || faker.person.fullName(),
        amount: input.amount ?? Number(faker.finance.amount({ min: 50, max: 5000, dec: 2 })),
        status: input.status || 'OPEN',
        description: input.description || '',
        createdAt: new Date().toISOString(),
      };
      CLAIMS.unshift(newClaim);
      return newClaim;
    },
    updateClaim: (_, { id, input }) => {
      const idx = CLAIMS.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error('Not found');
      CLAIMS[idx] = { ...CLAIMS[idx], ...input };
      return CLAIMS[idx];
    },
    changeStatus: (_, { id, status }) => {
      const claim = CLAIMS.find((c) => c.id === id);
      if (!claim) throw new Error('Not found');
      claim.status = status;
      return claim;
    },
  },
};

async function start() {
  const app = express();
  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();
  app.use(
    '/graphql',
    cors(),
    bodyParser.json(),
    expressMiddleware(server, {
      context: async () => ({}),
    })
  );
  app.listen({ port: PORT }, () => {
    console.log(`GraphQL ready at http://localhost:${PORT}/graphql`);
  });
}

start().catch((e) => {
  console.error(e);
  process.exit(1);
});
