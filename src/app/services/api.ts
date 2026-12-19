import { HttpClient,HttpHeaders, HttpParams } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { BehaviorSubject, Observable } from "rxjs";
import { BreadcrumbService } from '../breadcrum/breadcrumbService';


@Injectable({
  providedIn: 'root',
})
export class Api {
      
  systemInfoID: any = '1';
   objectArr:any = []
  prepareImagePath(imageName: string, imagePurpose: string) {
    return this.baseURL + "api/VedantaLogin/DownloadImages?imageName=" + imageName + "&imagePurpose=" + imagePurpose;
  }


  public baseURL: string;
  httpClient: any;
  constructor(http: HttpClient, @Inject('BASE_URL') baseUrl: string, private breadcrumbService: BreadcrumbService) {
    this.baseURL = baseUrl;
   // this.baseURL = 'https://app.capsai.cloud/';
    this.httpClient = http;
  }
  getQRCode(entityType: string, entityName: string, entityID: string): any {
    
     //explain.. for purchase self by customer this will build as http://216.48.181.17/customerselfpurchase/5 .. ID=5 is block ID
    // http://216.48.181.17/ViewDetails/Block/Canteen/5 - 3 params tell us about, EntiryType (Object name), Entity Name : Canteen, EntityID. RowID in DB
     
    var componentType = entityType == 'Block' ? 'customerselfpurchase/' + entityID
      : 'ViewDetails/' + entityType + '/' + entityName + '/' + entityID; //here we can preprare how do we want to handle the QR code URL

    return this.baseURL + componentType; 
  }

  postUrlData(urlextension: any, body: any): any {
    //console.log(this.baseURL + urlextension, body);
    return this.httpClient.post(this.baseURL + urlextension, body, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });

  }

  postEmail(urlextension: string, body: any): Observable<any> {
    return this.httpClient.post(this.baseURL + urlextension, body, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }

  //sendEmail(emailTo: string, subject: string, body: string, fileUrl:string): Observable<any> {
  //  const url = `${this.baseURL}SendEmail`;

  //  const emailData = {
  //    emailToAddress: emailTo,
  //    subject: subject,
  //    body: body,
  //    fileUrl: fileUrl
  //  };

  //  return this.httpClient.post(url, emailData, {
  //    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  //  });
  //}

  sendEmail(fromEmail: string, emailTo: string, subject: string, body: string, ccEmail?: string, fileUrl?: string[], emailMessageID?: string, createTicketOnSend: boolean = false, organizationID?: string): Observable<any> {
    const url = `${this.baseURL}SendEmail`;
    const storedOrgId = localStorage.getItem('currentOrgID');
    const hasStoredOrgId = !!storedOrgId && storedOrgId !== 'null' && storedOrgId !== 'undefined';
    const resolvedOrgId = organizationID
      ? Number(organizationID)
      : (hasStoredOrgId ? Number(storedOrgId) : null);
    const emailData = {
      FromAddress: fromEmail,   // Sender's Email (Now required)
      EmailToAddress: emailTo,  // Recipient's Email
      Subject: subject,
      Body: body,
      CcAddress: ccEmail || '', // Optional CC Emails (empty if not provided)
      FileUrls: fileUrl || [],    // Optional File Attachment
      OriginalMessageId: emailMessageID || '',
      CreateTicketOnSend: createTicketOnSend,
      OrganizationID: resolvedOrgId
    };

    return this.httpClient.post(url, emailData, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
      responseType: 'text' as 'json' 
    });
  }

  // Sends from the ProductService's own mailbox. The server looks up EmailID + app password.
  sendCampaignEmail(productServiceID: number, emailTo: string, subject: string, body: string, ccEmail?: string): Observable<any> {
    return this.httpClient.post(this.baseURL + 'SendCampaignEmail', {
      ProductServiceID: productServiceID,
      EmailToAddress: emailTo,
      Subject: subject,
      Body: body,
      CcAddress: ccEmail || ''
    }, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }


  uploadFiles(files: File[], entityType: string, entityID: number, filePurpose: string): Observable<any> {
    const formData = new FormData();
    files.forEach(file => formData.append('file', file, file.name));
    formData.append('entityType', entityType);
    formData.append('entityID', entityID.toString());
    formData.append('filePurpose', filePurpose);

    return this.httpClient.post(this.baseURL +'UploadFile', formData);
  }

  downloadFile(filePurpose: string, fileName: string): Observable<Blob> {
    const params = new HttpParams()
      .set('filePurpose', filePurpose)
      .set('fileName', fileName);

    return this.httpClient.get(this.baseURL + 'DownloadFile', {
      params: params,
      responseType: 'blob' // Important for handling file downloads
    });
  }


  postUrlDataByImage(urlextension: any, body: any): any {
    return this.httpClient.post(this.baseURL + urlextension, body);
  }

  getForeignKeyData(tableName: string, keyColumn: string, nameColumns: string, filter: string): Observable<any[]> {
    let params = new HttpParams()
      .set('tableName', tableName)
      .set('keyColumn', keyColumn)
      .set('nameColumns', nameColumns)
      .set('filter', filter);

    return this.httpClient.get(this.baseURL + "FetchForeignKeyData", { params });
  }



  getCommonMappingKeyData(tableName: string, keyColumn: string, nameColumns: string, filter: string): Observable<any[]> {
    let params = new HttpParams()
      .set('tableName', tableName)
      .set('keyColumn', keyColumn)
      .set('nameColumns', nameColumns)
      .set('filter', filter);

    return this.httpClient.get(this.baseURL + "CommonMappingKeyData", { params });
  }

  //setbreadCrumb(Indexlevel: any, clabel: any, clink: any, ckeyId: any): any {
  //  var breadArr = [] 
  //  breadArr = this.breadcrumbService.getBreadcrumbs();
  //  var itemFound = breadArr.length > 0 ? breadArr.filter(ad => ad.label == clabel).length : 0;
  //  //lets ensure that the item is not exiss in the breadcrum already.. add only if Zero
  //  if (itemFound == 0) {
  //    breadArr.push({ 'Indexlevel': Indexlevel, 'label': clabel, 'link': clink, 'keyId': ckeyId });
  //    this.breadcrumbService.setBreadcrumbs(breadArr);
  //  }
  //}

  setbreadCrumb(Indexlevel: any, clabel: any, clink: any, ckeyId: any, cactionType: any = 'route'): any {
    var breadArr = []
    breadArr = this.breadcrumbService.getBreadcrumbs();
    var itemFound = breadArr.length > 0 ? breadArr.filter(ad => ad.label == clabel).length : 0;
    //lets ensure that the item is not exiss in the breadcrum already.. add only if Zero
    if (itemFound == 0) {
      breadArr.push({ 'Indexlevel': Indexlevel, 'label': clabel, 'link': clink, 'keyId': ckeyId, 'actionType': cactionType });
      this.breadcrumbService.setBreadcrumbs(breadArr);
    }
  }

  SetObjectValueArray(objectname: any, cvalue: any, cname: any): any { 
    var indexOfObject: any;
    var itemFound = this.objectArr.length > 0 ? this.objectArr.filter(ad => ad.objectname == objectname).length : 0;
    if (itemFound != 0) {
      indexOfObject = this.objectArr.findIndex(item => item.objectname === objectname);
      this.objectArr.splice(indexOfObject, 1);
    }
    this.objectArr.push({ 'objectname': objectname, 'cvalue': cvalue,'cname':cname });
  }

  getObjectID(objectname: any): any {
    var itemFound = this.objectArr.length > 0 ? this.objectArr.filter(ad => ad.objectname == objectname) : 0;
    if (itemFound.length != 0) {
      return itemFound[0].cvalue;
    }
  }

  getObjectName(objectname: any): any {
    var itemFound = this.objectArr.length > 0 ? this.objectArr.filter(ad => ad.objectname == objectname) : 0;
    if (itemFound.length != 0) {
      return itemFound[0].cname;
    }
    else
      return "";
  }

  toISTDateTime(): string {
    const now = new Date();
    const istOffsetMs = 5.5 * 60 * 60000; // IST is UTC+5:30
    const istShifted = new Date(now.getTime() + istOffsetMs);
    // toISOString() always appends 'Z' (UTC) — strip it since these are actually IST wall-clock values
    return istShifted.toISOString().slice(0, -1); // "2026-07-08T18:55:00.000"
  }

  getBoolean(value: any): boolean {
    return (value != null && value !== '') ? value : false;
  }

  getInt(value: any): number {
    return (value != null && value !== '') ? value : 0;
  }

  getString(value: any): string {
    return (value != null && value !== '') ? value : '';
  }

  getDate(value: any): string {
    return (value != null && value !== '') ? value : this.toISTDateTime();
  }
}

export class GlobalKeys {

  constructor() { }

  public currentOrgID = "currentOrgID";
  public currentOrgName = "currentOrgName";

  public currentLocationID = "currentLocationID";
  public currentLocationName = "currentLocationName";

  public currentFYID = "currentFYID";
  public currentFYYear = "currentFYYear";
  public currentFYIdentifier = "currentFYIdentifier";

}
 
export class LocalStorage {

  constructor() { }

  public saveData(key: string, value: string) {
    localStorage.setItem(key, value);
  }

  public getData(key: string) {
    return localStorage.getItem(key)
  }
  public removeData(key: string) {
    localStorage.removeItem(key);
  }

  public clearData() {
    localStorage.clear();
  }

}


export enum OperationType {
  list,
  add,
  edit,
  delete,
}

export enum keys {
  tenantName = "CAPS-AI",
  SystemInfoID = 'SystemInfoID',
  userInfoID = 'UserInfoID',
  updatedByUser = 'LoggedInUser'
};

export enum Tables {
  SystemInfo = "SystemInfo"

}
