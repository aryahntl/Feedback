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
  ) { }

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

  // The whole sidebar surface toggles on desktop. Action buttons keep
  // their own behaviour and are handled by their individual click methods.
  onSidebarClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    if (target.closest('button, .brand-logo-button, a, input, select, textarea')) {
      return;
    }

    // On mobile, tapping a non-action area inside the open drawer closes it.
    if (this.mobileOpen) {
      this.closeMobile.emit();
      return;
    }

    this.toggleCollapsed.emit();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const clickedInside = this.elementRef.nativeElement.contains(event.target);

    if (!clickedInside) {
      this.closeSidebar();
    }
  }

  closeSidebar(): void {
    if (this.mobileOpen) {
      this.closeMobile.emit();
      return;
    }

    if (!this.collapsed) {
      this.toggleCollapsed.emit();
    }
  }

  closeAfterAction(): void {
    if (this.mobileOpen) {
      this.closeMobile.emit();
      return;
    }

    this.toggleCollapsed.emit();
  }

  // Dashboard navigation remains unchanged.
  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
    this.closeAfterAction();
  }

  // Logo click: toggle on desktop; close the drawer on mobile.
  expendSidebar(): void {
    if (this.mobileOpen) {
      this.closeMobile.emit();
      return;
    }

    this.toggleCollapsed.emit();
  }

  chooseFilter(filter: string): void {
    this.filterChange.emit(filter);
    this.closeAfterAction();
  }

  onCreateMeeting(): void {
    this.createMeeting.emit();
    this.closeAfterAction();
  }

  onLogout(): void {
    this.logoutRequested.emit();
    this.closeAfterAction();
  }

  toggleSidebar(): void {
    if (this.mobileOpen) {
      this.closeMobile.emit();
      return;
    }

    this.toggleCollapsed.emit();
  }
}
