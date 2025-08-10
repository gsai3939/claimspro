import { gql } from 'graphql-tag';

export const QUERY_CLAIMS = gql`
  query Claims($q: String, $status: String, $offset: Int, $limit: Int) {
    claims(q: $q, status: $status, offset: $offset, limit: $limit) {
      items { id policyNumber claimantName status amount createdAt }
      total
    }
  }
`;

export const QUERY_CLAIM = gql`
  query Claim($id: ID!) {
    claim(id: $id) {
      id policyNumber claimantName status amount createdAt description
    }
  }
`;

export const MUT_CREATE_CLAIM = gql`
  mutation CreateClaim($input: CreateClaimInput!) {
    createClaim(input: $input) { id }
  }
`;

export const MUT_UPDATE_CLAIM = gql`
  mutation UpdateClaim($id: ID!, $input: UpdateClaimInput!) {
    updateClaim(id: $id, input: $input) { id }
  }
`;

export const MUT_CHANGE_STATUS = gql`
  mutation ChangeStatus($id: ID!, $status: String!) {
    changeClaimStatus(id: $id, status: $status) { id status }
  }
`;
