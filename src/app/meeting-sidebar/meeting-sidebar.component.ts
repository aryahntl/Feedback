import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-meeting-sidebar',
  templateUrl: './meeting-sidebar.component.html',
  styleUrls: ['./meeting-sidebar.component.css']
})
export class MeetingSidebarComponent {
  constructor(private router: Router) {}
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

  // In collapsed desktop mode, clicking the logo or any navigation icon expands the sidebar.
  openIfCollapsed(): void {
    if (this.collapsed) {
      this.toggleCollapsed.emit();
    }
  }


  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
    this.closeMobile.emit();
  }

  chooseFilter(filter: string): void {
    this.openIfCollapsed();
    this.filterChange.emit(filter);
    this.closeMobile.emit();
  }

  onOutsideClick(): void {
    if (this.mobileOpen) {
      this.closeMobile.emit();
      return;
    }

    if (!this.collapsed) {
      this.toggleCollapsed.emit();
    }
  }

  onCreateMeeting(): void {
    this.openIfCollapsed();
    this.createMeeting.emit();
    this.closeMobile.emit();
  }

  onLogout(): void {
    this.logoutRequested.emit();
  }
}
