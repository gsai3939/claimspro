import { ApplicationConfig, inject } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideApollo } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import { ApolloClientOptions, InMemoryCache } from '@apollo/client/core';
import { environment } from '../../environments/environment';

export function createApolloOptions(): ApolloClientOptions<unknown> {
  const httpLink = inject(HttpLink);
  return {
    link: httpLink.create({ uri: environment.GRAPHQL_URL }),
    cache: new InMemoryCache(),
  };
}

export const APOLLO_PROVIDERS: ApplicationConfig['providers'] = [
  provideHttpClient(withFetch()),
  provideApollo(() => createApolloOptions()),
];
