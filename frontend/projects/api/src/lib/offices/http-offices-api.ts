import { Injectable } from '@angular/core';
import { getJson } from '../http/request';
import type { Offices, OfficesApi } from './office';

/** `OfficesApi` over HTTP. The Offices route binds it, so it stays out of the initial bundle. */
@Injectable()
export class HttpOfficesApi implements OfficesApi {
  getOffices(teamId: string, signal: AbortSignal): Promise<Offices> {
    return getJson<Offices>(`/api/teams/${encodeURIComponent(teamId)}/offices`, signal);
  }
}
