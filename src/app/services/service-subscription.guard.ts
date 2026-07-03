import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { forkJoin, Observable, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { Api } from './api';

@Injectable({
  providedIn: 'root'
})
export class ServiceSubscriptionGuard implements CanActivate {

  constructor(private api: Api, private router: Router) {

  }

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | boolean | UrlTree {
    let url: string = state.url;
    return this.IsServiceSubscribed(url).pipe(
      map(isSubscribed => {
        if (isSubscribed) {
          return true;              
        }
        return this.router.parseUrl('/home');  
      })
    );
  }


  IsServiceSubscribed(url: string): Observable<boolean> {
    let userInfoID = localStorage.getItem('UserInfoID');
    const routeName = url.toLowerCase().split('/').pop();
    return this.api
      .postUrlData(`UserServiceSelectAllByUserInfoID?userInfoID=${userInfoID}`, null)
      .pipe(
        switchMap((data: any) => {
          const list = data.UserServiceList;

          if (!list || list.length === 0) {
            return of(false);
          }
          const calls = list.map(x =>
            this.api.postUrlData(`ServiceCatalogSelect?ServiceCatalogID=${x.ServiceCatalogID}`, null)
          );
          return forkJoin(calls);
        }),
        map((results:any) => {
          const allCatalogs = results.flatMap(r => r.ServiceCatalogList);
          return allCatalogs.some(
            x => x.ComponentName.toLowerCase() === routeName
          );
        })
      );
  }

}
