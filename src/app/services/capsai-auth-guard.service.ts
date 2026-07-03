import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CapsaiAuthGuardService implements CanActivate {

  constructor(private router: Router, private authGuard: AuthService) { }

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): boolean | UrlTree {
    let url: string = state.url;

    return this.checkLogin(url);
  }

  checkLogin(url: string): true | UrlTree {

    let val: string = localStorage.getItem("isUserLoggedIn");
 
    if (val !== null && val == 'true') {
      if (url == "/secure-login") {
        this.router.parseUrl("/home");
      } else {
        return true;
      }
    } else {
      return this.router.parseUrl('/secure-login');;
    }
  }
}
