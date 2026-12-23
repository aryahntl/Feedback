
import {
  Component,
  EventEmitter,
  Input,
  Output,
  HostListener,
  ElementRef
} from '@angular/core';

import { Router } from '@angular/router';

@Component({
  selector: 'app-meeting-sidebar',
  templateUrl: './meeting-sidebar.component.html',
  styleUrls: ['./meeting-sidebar.component.css']
})
export class MeetingSidebarComponent {

  constructor(
    private router: Router,
    private elementRef: ElementRef
  ) {}

  @Input() collapsed = false;
  @Input() mobileOpen = false;
  @Input() activeFilter = 'All';

  @Input() displayName = 'CAPS User';
  @Input() displayRole = 'Workspace Member';
  @Input() displayEmail = '';
  @Input() avatarInitial = 'U';
  @Input() employeePhotoUrl = '';
  @Input() profileLoading = false;

  @Output() filterChange = new EventEmitter<string>();
  @Output() createMeeting = new EventEmitter<void>();
  @Output() closeMobile = new EventEmitter<void>();
  @Output() toggleCollapsed = new EventEmitter<void>();
  @Output() logoutRequested = new EventEmitter<void>();

  // Detect clicks outside the sidebar.
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {

    const clickedInside =
      this.elementRef.nativeElement.contains(event.target);

    if (clickedInside) {
      return;
    }

    this.closeSidebar();
  }

  // Close mobile sidebar or collapse desktop sidebar.
  closeSidebar(): void {

    if (this.mobileOpen) {
      this.closeMobile.emit();
      return;
    }

    if (!this.collapsed) {
      this.toggleCollapsed.emit();
    }
  }

  // Dashboard navigation.
  goToDashboard(): void {

    this.router.navigate(['/dashboard']);
    this.closeSidebar();
  }

  // Meeting filter selection.
  chooseFilter(filter: string): void {

    this.filterChange.emit(filter);
    this.closeSidebar();
  }

  // Create meeting.
  onCreateMeeting(): void {

    this.createMeeting.emit();
    this.closeSidebar();
  }

  // Logout.
  onLogout(): void {

    this.logoutRequested.emit();
    this.closeSidebar();
  }
}
