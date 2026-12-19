import { Injectable } from '@angular/core';  
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap, delay, retry, map } from 'rxjs/operators';
import { User } from '../models/user';
import { Api } from './api';
import { Router } from '@angular/router';
import { OrganizationService } from '../services/organization.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private currentUserSubject: BehaviorSubject<User>;
  public currentUser: Observable<User>;
 

  isUserLoggedIn: boolean = false;  

  constructor(public Api: Api, private router: Router, private orgService: OrganizationService) {
    this.currentUserSubject = new BehaviorSubject<User>(JSON.parse(localStorage.getItem('currentUser')));
    this.currentUser = this.currentUserSubject.asObservable();
    //console.log(this.currentUser);
  }


  login(userName, password) {
    this.isUserLoggedIn = false;
    return this.Api.postUrlData("vedantalogin?userName=" + userName + '&' + "password=" + password, null)
      .pipe(map(response => {
        // Response now carries every org/role Membership this login matches
        // (see CapsAI_Login / GenerateJSONWebToken), not a single flat user -
        // we only know the JWT is valid here, we don't yet know which
        // membership to broadcast as currentUser. That happens in
        // setActiveMembership() once the caller has resolved one.
        var loginResult = response as any;
        if (loginResult.token && loginResult.token.length > 10) {
          this.isUserLoggedIn = true;
        }
        return response;
      }));
  }

  // Called once the calling component has resolved which Memberships[] entry
  // to use (automatically when there's exactly one, or after a picker when
  // there's more than one). Builds the flat, User-shaped object every other
  // component already reads via currentUser, and is the single place that
  // shape gets assembled from a chosen membership.
  setActiveMembership(membership: any) {
    const user: any = {
      token: localStorage.getItem('jwttoken'),
      UserInfoID: membership.UserInfoID,
      CustomerID: membership.CustomerID,
      UserName: membership.UserName,
      PhoneNumber: membership.PhoneNumber,
      EmailID: membership.EmailID,
      IsAdminUser: membership.IsAdminUser,
      EmployeeID: membership.EmployeeID,
      UserRoleID: membership.UserRoleID,
      OrganizationID: membership.OrganizationID,
      IsActive: membership.IsActive,
      UserRoleName: membership.UserRoleName,
      LoginType: membership.LoginType
    };

    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user as User);
  }

  Organisation(Name, About, organisationtype, EmailID, Website, PhoneNo, City, State, ZipPostal, Area, Country, Board, CoEdType, EventDate, DateModified, UpdatedByUser) {
    var body = { EduOrganisationID: Name, About, organisationtype, EmailID, Website, PhoneNo, City, State, ZipPostal, Area, Country, Board, CoEdType, EventDate, DateModified, UpdatedByUser };
    return this.Api.postUrlData("api/EduOrganisation", body)
    }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/logout']);
  }
    clearSession() {
      this.isUserLoggedIn = false;
      localStorage.removeItem('isUserLoggedIn');
      localStorage.removeItem('jwttoken');
      localStorage.removeItem('userName');
      localStorage.removeItem('userRole');
      localStorage.removeItem('tenantID');
      localStorage.removeItem('tenantName');
      localStorage.removeItem('isUserLoggedIn');
      localStorage.removeItem('currentUser');
      localStorage.removeItem('FeedbackEmployee');
      //localStorage.removeItem('SystemInfoID');
      localStorage.removeItem('IsAdminUser');
      localStorage.removeItem('EmailID');
      localStorage.removeItem('UserInfoID');
      localStorage.removeItem('PhoneNumber');
      localStorage.removeItem('LoggedInUser');
      localStorage.removeItem('EmployeeID');
      localStorage.removeItem('IsActive');
      localStorage.removeItem('currentOrg');
      localStorage.removeItem('OrganizationName');
      localStorage.removeItem('OrganizationID');
      localStorage.removeItem('currentLocation');
      localStorage.removeItem('currentFinancialYear');
      localStorage.removeItem('currentOrgID');
      localStorage.removeItem('currentOrgName');
      localStorage.removeItem('currentLocationID');
      localStorage.removeItem('currentLocationName');
      localStorage.removeItem('OrganizationList');
      localStorage.removeItem('Memberships');
      this.currentUserSubject.next(null);
      this.orgService.setGlobalOrganization(null, null, null, null, null, null);
    }

  public get currentUserValue(): User {
    return this.currentUserSubject.value;
  }
   


  public RegisterUser() {
  if (this.isUserLoggedIn == false) {
      this.router.navigate(['secure-login']);
    }
    
  }
}
