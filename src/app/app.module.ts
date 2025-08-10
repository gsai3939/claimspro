// src/app/app.module.ts
import { NgModule, inject } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';

import { AppComponent } from './app.component';
import { routes } from './app.routes';

import { provideApollo } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import { ApolloClientOptions, InMemoryCache } from '@apollo/client/core';
import { environment } from '../environments/environment';

export function createApolloOptions(httpLink: HttpLink): ApolloClientOptions<unknown> {
  return {
    link: httpLink.create({ uri: environment.GRAPHQL_URL }),
    cache: new InMemoryCache(),
  };
}

@NgModule({
  declarations: [], // ⬅️ no declarations for standalone components
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    RouterModule.forRoot(routes),
    AppComponent, // ⬅️ import the standalone root component
  ],
  providers: [
    provideApollo(() => createApolloOptions(inject(HttpLink))),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
