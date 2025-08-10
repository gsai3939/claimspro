import { APOLLO_OPTIONS } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import { InMemoryCache, ApolloClientOptions } from '@apollo/client/core';
import { inject } from '@angular/core';
import { environment } from '../../environments/environment';

export function apolloOptionsFactory(): ApolloClientOptions<any> {
  const httpLink = inject(HttpLink);
  return {
    link: httpLink.create({ uri: environment.GRAPHQL_URL }),
    cache: new InMemoryCache(),
    defaultOptions: {
      watchQuery: { fetchPolicy: 'cache-and-network' },
      query: { fetchPolicy: 'network-only' }
    }
  };
}

export const APOLLO_PROVIDER = {
  provide: APOLLO_OPTIONS,
  useFactory: apolloOptionsFactory,
};
