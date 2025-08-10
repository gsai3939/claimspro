import { Injectable } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Claim, Page } from '../models/claim.model';
import { QUERY_CLAIMS, QUERY_CLAIM, MUT_CREATE_CLAIM, MUT_UPDATE_CLAIM, MUT_CHANGE_STATUS } from './claims.gql';

@Injectable({ providedIn: 'root' })
export class ClaimsService {
  constructor(private apollo: Apollo) {}

  list(params: { q?: string; status?: string; offset?: number; limit?: number }): Observable<Page<Claim>> {
    return this.apollo.watchQuery<{ claims: Page<Claim> }>({
      query: QUERY_CLAIMS,
      variables: params,
    }).valueChanges.pipe(map((res: any) => res.data.claims));
  }

  get(id: string): Observable<Claim> {
    return this.apollo.query<{ claim: Claim }>({
      query: QUERY_CLAIM,
      variables: { id },
    }).pipe(map((res: any) => res.data.claim));
  }

  create(input: Partial<Claim>) {
    return this.apollo.mutate({ mutation: MUT_CREATE_CLAIM, variables: { input } });
  }

  update(id: string, input: Partial<Claim>) {
    return this.apollo.mutate({ mutation: MUT_UPDATE_CLAIM, variables: { id, input } });
  }

  changeStatus(id: string, status: Claim['status']) {
    return this.apollo.mutate({ mutation: MUT_CHANGE_STATUS, variables: { id, status } });
  }
}
