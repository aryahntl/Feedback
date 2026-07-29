import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class BreadcrumbService {
  public breadcrumbsSubject: BehaviorSubject<{ Indexlevel: number, label: string, link: string, keyId: string, actionType?: string  }[]> = new BehaviorSubject([]);
  breadcrumbs$: Observable<{ Indexlevel: number, label: string, link: string, keyId: string, actionType?: string }[]> = this.breadcrumbsSubject.asObservable();

  // Emits the clicked breadcrumb item so any subscriber can react
  private breadcrumbClickedSource = new Subject<any>();
  breadcrumbClicked$ = this.breadcrumbClickedSource.asObservable();

  // Registry of custom actions, keyed by keyId (so multiple pages can register independently)
  private customActions: Map<string, (item: any) => void> = new Map();
 
  constructor() {
  }

  getIndexBreadcrumbs(): any {
    return this.breadcrumbsSubject.value.length;
  }

  getBreadcrumbs(): any {
    return this.breadcrumbsSubject.value;
  }

  setBreadcrumbs(breadcrumbs: { Indexlevel: number, label: string, link: string, keyId: string, actionType?: string  }[]): void {
    this.breadcrumbsSubject.next(breadcrumbs);
  }

  clearBreadcrumbs(): void {
    this.breadcrumbsSubject.next([]);
  }

  // Registers a callback to run when a breadcrumb with this keyId is clicked,
  // instead of navigating. Call this once (e.g. in ngOnInit of the owning component).
  registerCustomAction(keyId: string, callback: (item: any) => void): void {
    this.customActions.set(keyId, callback);
  }

  unregisterCustomAction(keyId: string): void {
    this.customActions.delete(keyId);
  }

  // Called by BreadcrumbComponent on click. Returns true if a custom action handled it
  // (so the component knows not to navigate), false if it should navigate normally.
  handleBreadcrumbClick(item: any): boolean {
    this.breadcrumbClickedSource.next(item);

    if (item.actionType === 'custom') {
      const action = this.customActions.get(item.keyId);
      if (action) {
        action(item);
        return true; // handled — don't navigate
      }
    }
    return false; // not a custom action — proceed with navigation
  }
}


