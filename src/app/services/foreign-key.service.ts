import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ForeignKeyService {
  public keySubjects: { [columnName: string]: BehaviorSubject<any> } = {};
  
  setKey(columnName: string, value: any): void {
    if (!this.keySubjects[columnName]) {
      this.keySubjects[columnName] = new BehaviorSubject<any>(value);
    } else {
      this.keySubjects[columnName].next(value);
    }
  }

  getKeyObservable(columnName: string) {
    if (!this.keySubjects[columnName]) {
      this.keySubjects[columnName] = new BehaviorSubject<any>(null);
    }
    return this.keySubjects[columnName].asObservable();
  }

  getKeyValue(columnName: string): any {
    console.log('getKeyValue', this.keySubjects);
    return this.keySubjects[columnName].getValue();
  }
}
