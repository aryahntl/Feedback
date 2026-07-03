import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrganizationService {


  private currentOrgSubject: BehaviorSubject<GlobalSelectedOrg>;
  public currentOrg: Observable<GlobalSelectedOrg>;


  constructor() {
    //todo: may be we can set what is available in local storage 
    var gOrg = new GlobalSelectedOrg(localStorage.getItem('currentOrgID'), localStorage.getItem('currentOrgName')
      , localStorage.getItem('currentLocationID'), localStorage.getItem('currentLocationName'),
      localStorage.getItem('currentFYID'), localStorage.getItem('currentFYIdentifier'));
    this.currentOrgSubject = new BehaviorSubject<GlobalSelectedOrg>(gOrg);
    this.currentOrg = this.currentOrgSubject.asObservable();
  }

  setGlobalOrganization(orgID: any, orgName: any, locationID: any, locationName: any, financialYearID: any, financialYear: any) {

    // Save in localStorage for persistence
    localStorage.setItem('currentOrgID', orgID);
    localStorage.setItem('currentOrgName', orgName);
    localStorage.setItem('currentLocationID', locationID);
    localStorage.setItem('currentLocationName', locationName);
    localStorage.setItem('currentFYID', financialYearID);
    localStorage.setItem('currentFYIdentifier', financialYear);
    var gOrg = new GlobalSelectedOrg(orgID, orgName, locationID, locationName, financialYearID, financialYear);
    this.currentOrgSubject.next(gOrg);
  }




  get currentOrgValue(): GlobalSelectedOrg {
    return this.currentOrgSubject.value;
  }

}

export class GlobalSelectedOrg {
  public organizationID: any;
  public organizationName: any;
  public orgLocationID: any;
  public orgLocationName: any;
  public orgYearID: any;
  public orgYear: any;
  // public storageVars: StorageVars;



  constructor(orgID: any, orgName: any, locationID: any, locationName: any, financialYearID: any, financialYear: any) {
    this.organizationID = orgID;
    this.organizationName = orgID ? orgName : 'NoOrganization';
    this.orgLocationID = locationID;
    this.orgLocationName = locationID ? locationName : 'NoLocation';
    this.orgYearID = financialYearID;
    this.orgYear = financialYear;
  }

}
export class StorageVars {

  public CurrentOrgName = 'currentOrgName';

}
