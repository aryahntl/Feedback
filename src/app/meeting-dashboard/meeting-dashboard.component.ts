import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Api } from '../services/api';
import { AuthService } from '../services/auth.service';
import { forkJoin } from 'rxjs';
import * as XLSX from 'xlsx';


interface Meeting {
  meetingId: number;
  organizationID: number;
  meetingCode: string;
  title: string;
  description: string;
  meetingType: string;
  status: string;
  scheduledStartAt: string;
  scheduledEndAt: string | null;
  createdByExternalUserId: string;
  createdByEmail: string;
  createdByName: string;
  updatedByUser: string;
  startedAt?: string | null;
  endedAt?: string | null;
  cancelledAt?: string | null;
  dateAdded?: string | null;
  dateModified?: string | null;
}

@Component({
  selector: 'app-meeting-dashboard',
  templateUrl: './meeting-dashboard.component.html',
  styleUrls: ['./meeting-dashboard.component.css']
})
export class MeetingDashboardComponent implements OnInit {
  meetings: Meeting[] = [];
  filteredMeetings: Meeting[] = [];
  selectedMeeting: Meeting | null = null;


  invitationRecipients: any[] = [];
  newRecipientName = '';
  newRecipientEmail = '';
  recipientFileName = '';
  invitationSending = false;

  copyLinkMessage = '';

  organizationID = 0;
  organizationName = '';
  organizationLogo = '';
  userInfoID = 0;
  employeeID = 0;

  loggedInUser: any = {};
  loggedInEmployee: any = null;
  employeePhotoUrl = '';
  userRoleName = '';
  contextLoaded = false;

  loading = false;
  saving = false;
  profileLoading = false;
  insightsLoading = false;

  private _errorMessage = '';
  private _successMessage = '';
  private errorMessageTimer: any;
  private successMessageTimer: any;

  get errorMessage(): string {
    return this._errorMessage;
  }

  set errorMessage(value: string) {
    this._errorMessage = value || '';
    if (this.errorMessageTimer) {
      clearTimeout(this.errorMessageTimer);
    }
    if (this._errorMessage) {
      this.errorMessageTimer = setTimeout(() => {
        this._errorMessage = '';
      }, 3000);
    }
  }

  get successMessage(): string {
    return this._successMessage;
  }

  set successMessage(value: string) {
    this._successMessage = value || '';
    if (this.successMessageTimer) {
      clearTimeout(this.successMessageTimer);
    }
    if (this._successMessage) {
      this.successMessageTimer = setTimeout(() => {
        this._successMessage = '';
      }, 3000);
    }
  }

  profileMessage = '';

  searchText = '';
  activeFilter = 'All';
  showForm = false;
  isEditMode = false;
  sidebarCollapsed = false;
  mobileSidebarOpen = false;
  endTimeManuallyChanged = false;
  editableStatuses: string[] = ['Scheduled', 'Live', 'Ended', 'Cancelled'];

  meetingInsights: any = {
    attendees: [],
    agenda: [],
    invitations: [],
    questions: [],
    answers: []
  };

  meetingTypes: string[] = [
    'General', 'Training', 'Review', 'Board Meeting', 'Town Hall', 'Other'
  ];

  // Database constraint CK_Meetings_Status permits Scheduled, Live, Ended, Cancelled.
  statuses: string[] = ['Scheduled', 'Live', 'Ended', 'Cancelled'];

  form: any = this.getEmptyForm();

  constructor(
    private api: Api,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadLoginContext();
  }

  toggleSidebar(): void {
    if (window.innerWidth <= 760) {
      this.mobileSidebarOpen = !this.mobileSidebarOpen;
    } else {
      this.sidebarCollapsed = !this.sidebarCollapsed;
    }
  }

  openLiveMeeting(meeting: any): void {

    if (!meeting || !meeting.meetingCode) {
      return;
    }

    this.router.navigate([
      '/meeting/join',
      meeting.meetingCode
    ]);

  }

  addRecipient(): void {
    const name = (this.newRecipientName || '').trim();
    const email = (this.newRecipientEmail || '').trim().toLowerCase();

    if (!name || !email) {
      this.errorMessage = 'Please enter recipient name and email.';
      return;
    }

    if (!this.isValidEmail(email)) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    if (this.invitationRecipients.some(x => x.email.toLowerCase() === email)) {
      this.errorMessage = 'This email address is already added.';
      return;
    }

    this.invitationRecipients.push({ name: name, email: email });

    this.newRecipientName = '';
    this.newRecipientEmail = '';
    this.errorMessage = '';
  }

  removeRecipient(index: number): void {
    this.invitationRecipients.splice(index, 1);
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  onRecipientFileSelected(event: any): void {
    const file = event.target.files && event.target.files[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = (e: any) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        const rows: any[] = XLSX.utils.sheet_to_json(sheet, {
          defval: ''
        });

        if (!rows.length) {
          this.errorMessage = 'The Excel file is empty.';
          return;
        }

        const headers = Object.keys(rows[0]).map(x => x.trim().toLowerCase());

        if (headers.indexOf('name') === -1 || headers.indexOf('email') === -1) {
          this.errorMessage = 'Excel must contain Name and Email columns.';
          return;
        }

        let added = 0;

        rows.forEach(row => {
          const nameKey = Object.keys(row).find(
            x => x.trim().toLowerCase() === 'name'
          );

          const emailKey = Object.keys(row).find(
            x => x.trim().toLowerCase() === 'email'
          );

          const name = nameKey ? String(row[nameKey]).trim() : '';
          const email = emailKey ? String(row[emailKey]).trim().toLowerCase() : '';

          if (
            name &&
            this.isValidEmail(email) &&
            !this.invitationRecipients.some(
              x => x.email.toLowerCase() === email
            )
          ) {
            this.invitationRecipients.push({ name: name, email: email });
            added++;
          }
        });

        this.recipientFileName = file.name;

        this.successMessage = added + ' recipient(s) imported successfully.';
        this.errorMessage = '';

      } catch (error) {
        this.errorMessage = 'Unable to read Excel file. Please check its format.';
      }
    };

    reader.readAsArrayBuffer(file);
    event.target.value = '';
  }

  private loadLoginContext(): void {
    try {
      // Logged-in CAPS user (employee) or customer saved by the CAPS login in localStorage.
      const user = this.readCurrentUser();

      if (!user.UserInfoID && !user.CustomerID && !user.EmailID) {
        this.errorMessage = 'Login details were not found. Please sign in again.';
        this.router.navigate(['/login']);
        return;
      }

      const isCustomer = String(user.LoginType || '').toLowerCase() === 'customer';
      const externalUserId = this.getExternalUserId(user);

      this.userInfoID = Number(user.UserInfoID || 0);
      this.employeeID = Number(user.EmployeeID || 0);

      // The active organization membership selected during login is the source of truth.
      const selectedOrgID = Number(user.OrganizationID) || 0;
      this.organizationID = selectedOrgID;
      this.organizationName = String(user.OrganizationName || '').trim();
      this.userRoleName = user.UserRoleName || '';

      // Map the CAPS login to the dashboard user model.
      this.loggedInUser = {
        id: externalUserId,
        userInfoID: this.userInfoID,
        customerID: user.CustomerID || null,
        name: user.UserName,
        userName: user.UserName,
        email: user.EmailID,
        phoneNumber: user.PhoneNumber,
        loginType: user.LoginType,
        role: user.UserRoleName,
        isAdmin: String(user.IsAdminUser).toLowerCase() === 'true' || String(user.IsAdminUser) === '1',
        externalUserId: externalUserId,
        organizationName: this.organizationName
      };

      if (!externalUserId) {
        this.errorMessage = 'CAPS UserInfoID is missing from the login details. Please sign in again.';
        return;
      }

      if (!this.employeeID && !isCustomer) {
        this.profileMessage = 'Employee ID is missing from the login details.';
      }

      if (!selectedOrgID) {
        this.errorMessage = 'No organization is associated with your login.';
        return;
      }

      // Verify organization access and load dashboard data.
      this.profileLoading = true;
      this.verifyOrganizationAccess(selectedOrgID);

    } catch (error) {
      this.profileLoading = false;
      console.error('Login context error:', error);
      this.errorMessage = 'Unable to read your login details. Please sign in again.';
    }
  }

  // Read the login user and merge it with the complete active membership.
  // currentUser may not contain OrganizationName, while currentMembership
  // retains the membership returned by the login API.
  private readCurrentUser(): any {
    const parse = (value: string | null): any => {
      try { return value ? (JSON.parse(value) || {}) : {}; } catch (e) { return {}; }
    };

    const stored = Object.assign(
      {},
      parse(localStorage.getItem('user')),
      parse(localStorage.getItem('currentUser'))
    );
    const membership = parse(sessionStorage.getItem('currentMembership'));
    const storedOrganization = parse(localStorage.getItem('currentOrganization'));

    const pick = (source: any, names: string[]): any => {
      for (let i = 0; i < names.length; i++) {
        const value = source && source[names[i]];
        if (value !== undefined && value !== null && value !== '') {
          return value;
        }
      }
      return '';
    };

    // Prefer the active membership for organization values.
    const organizationID =
      pick(membership, ['OrganizationID', 'organizationID', 'OrganizationId']) ||
      pick(stored, ['OrganizationID', 'organizationID', 'OrganizationId']) ||
      localStorage.getItem('currentOrgID') ||
      localStorage.getItem('OrganizationID') || '';

    const organizationName =
      pick(membership, ['OrganizationName', 'organizationName', 'OrganisationName', 'organisationName', 'Name']) ||
      pick(stored, ['OrganizationName', 'organizationName', 'OrganisationName', 'organisationName']) ||
      pick(storedOrganization, ['OrganizationName', 'organizationName', 'OrganisationName', 'organisationName', 'Name']) ||
      localStorage.getItem('currentOrgName') ||
      localStorage.getItem('OrganizationName') ||
      localStorage.getItem('organizationName') ||
      '';

    return {
      UserInfoID: pick(stored, ['UserInfoID', 'userInfoID', 'UserInfoId']) ||
        pick(membership, ['UserInfoID', 'userInfoID', 'UserInfoId']) ||
        localStorage.getItem('UserInfoID') || '',
      CustomerID: pick(stored, ['CustomerID', 'customerID', 'CustomerId']) ||
        pick(membership, ['CustomerID', 'customerID', 'CustomerId']),
      EmployeeID: pick(stored, ['EmployeeID', 'employeeID']) ||
        pick(membership, ['EmployeeID', 'employeeID']),
      UserName: pick(stored, ['UserName', 'userName', 'Name', 'name']) ||
        pick(membership, ['UserName', 'userName', 'Name', 'name']),
      EmailID: pick(stored, ['EmailID', 'emailID', 'Email', 'email']) ||
        pick(membership, ['EmailID', 'emailID', 'Email', 'email']),
      PhoneNumber: pick(stored, ['PhoneNumber', 'phoneNumber']) ||
        pick(membership, ['PhoneNumber', 'phoneNumber']),
      LoginType: pick(stored, ['LoginType', 'loginType']) ||
        pick(membership, ['LoginType', 'loginType']),
      UserRoleID: pick(stored, ['UserRoleID', 'userRoleID']) ||
        pick(membership, ['UserRoleID', 'userRoleID']),
      UserRoleName: pick(stored, ['UserRoleName', 'userRoleName']) ||
        pick(membership, ['UserRoleName', 'userRoleName']),
      IsAdminUser: pick(stored, ['IsAdminUser', 'isAdminUser']) ||
        pick(membership, ['IsAdminUser', 'isAdminUser']),
      ExternalUserId: pick(stored, ['ExternalUserId', 'externalUserId']) ||
        pick(membership, ['ExternalUserId', 'externalUserId']),
      OrganizationID: organizationID,
      OrganizationName: organizationName
    };
  }

  // Same identity the live meeting page uses: UserInfoID for a CAPS employee, CustomerID for a customer.
  private getExternalUserId(user: any): string {
    const customer = String(user.LoginType || '').toLowerCase() === 'customer';
    const id = user.ExternalUserId ||
      (customer ? (user.CustomerID || user.UserInfoID) : (user.UserInfoID || user.CustomerID)) || '';
    return String(id).trim();
  }




  getMeetingLink(meeting: Meeting): string {
    if (!meeting || !meeting.meetingCode) {
      return '';
    }

    return window.location.origin +
      '/meeting/join/' +
      encodeURIComponent(meeting.meetingCode);
  }


  copyMeetingInvitation(meeting: any): void {
    this.copyMeetingLink(meeting);
  }
  copyMeetingLink(meeting: any): void {
    const meetingLink = this.getMeetingLink(meeting);

    if (!meetingLink) {
      this.copyLinkMessage = 'Meeting link is not available.';
      return;
    }

    const clipboard = (navigator as any).clipboard;

    if (clipboard && clipboard.writeText) {
      clipboard.writeText(meetingLink).then(
        () => {
          this.copyLinkMessage = 'Meeting link copied successfully!';
        },
        () => {
          this.copyLinkFallback(meetingLink);
        }
      );
    } else {
      this.copyLinkFallback(meetingLink);
    }
  }

  private copyLinkFallback(link: string): void {
    const textArea = document.createElement('textarea');

    textArea.value = link;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';

    document.body.appendChild(textArea);
    textArea.select();

    try {
      const copied = document.execCommand('copy');

      this.copyLinkMessage = copied
        ? 'Meeting link copied successfully!'
        : 'Unable to copy meeting link.';
    } catch (error) {
      this.copyLinkMessage = 'Unable to copy meeting link.';
    }

    document.body.removeChild(textArea);
  }

  private verifyOrganizationAccess(selectedOrgID: number): void {

    // Organization membership was already returned by the successful login API.
    // Use that membership as the dashboard's initial organization context.

    if (!selectedOrgID || selectedOrgID <= 0) {
      this.profileLoading = false;
      this.errorMessage = 'A valid organization is required.';
      return;
    }

    this.organizationID = selectedOrgID;


    // OrganizationID is sufficient to load meetings. The display name is
    // read from the login storage above when available; it is not an access check.
    this.profileLoading = false;
    this.errorMessage = '';

    // Keep the active login membership available to this dashboard session.
    localStorage.setItem('currentOrgID', String(this.organizationID));
    localStorage.setItem('currentOrgName', this.organizationName);

    this.form = this.getEmptyForm();
    this.contextLoaded = true;

    this.loadEmployeeDetails();
    this.loadMeetings(true);
  }

  private loadEmployeeDetails(): void {
    this.api.postUrlData(
      'EmployeeSelectAllByOrganizationID?organizationID=' + encodeURIComponent(String(this.organizationID)),
      {}
    ).subscribe(
      (response: any) => {
        const rows = response && (response.employeeList || response.EmployeeList);
        const employees = Array.isArray(rows) ? rows : [];

        let employee = employees.find((item: any) =>
          Number(item.employeeID !== undefined ? item.employeeID : item.EmployeeID) === this.employeeID
        );

        if (!employee && this.loggedInUser.email) {
          const loginEmail = String(this.loggedInUser.email).toLowerCase();
          employee = employees.find((item: any) =>
            String(item.emailAddress || item.EmailAddress || '').toLowerCase() === loginEmail
          );
        }

        this.loggedInEmployee = employee || null;
        this.employeePhotoUrl = employee ? this.resolveEmployeePhoto(employee) : '';

        if (employee) {
          const roleID = Number(employee.userRoleID !== undefined ? employee.userRoleID : employee.UserRoleID) || 0;
          if (roleID > 0) {
            this.loadUserRoles(roleID);
          }
        } else {
          this.profileMessage = 'Login profile loaded. No matching employee record was found in this organization.';
        }
      },
      (error: any) => {
        console.error('Employee lookup failed:', error);
        this.profileMessage = 'Login profile loaded; employee details could not be retrieved.';
      }
    );
  }

  // EmployeeAPI.MakeEmployee returns PhotoImage. It may contain a data URI,
  // raw base64 image data, or an already stored URL/path depending on the CAPS setup.
  private resolveEmployeePhoto(employee: any): string {
    const photo = employee && (
      employee.photoImage || employee.PhotoImage || employee.photoURL ||
      employee.PhotoURL || employee.photoUrl || employee.PhotoUrl ||
      employee.profileImage || employee.ProfileImage
    );

    if (!photo || typeof photo !== 'string') { return ''; }

    const value = photo.trim();
    if (!value) { return ''; }
    if (/^(data:image\/|https?:\/\/|blob:|\/)/i.test(value)) { return value; }

    // PhotoImage is commonly stored as base64 in the Employee record.
    if (/^[A-Za-z0-9+/]+={0,2}$/.test(value.replace(/\s/g, ''))) {
      return 'data:image/jpeg;base64,' + value.replace(/\s/g, '');
    }
    return value;
  }

  private loadUserRoles(roleID: number): void {
    this.api.postUrlData(
      'UserRoleSelectAllByOrganizationID?organizationID=' + encodeURIComponent(String(this.organizationID)),
      {}
    ).subscribe(
      (response: any) => {
        const rows = response && (response.userRoleList || response.UserRoleList);
        const roles = Array.isArray(rows) ? rows : [];
        const role = roles.find((item: any) =>
          Number(item.userRoleID !== undefined ? item.userRoleID : item.UserRoleID) === roleID
        );
        this.userRoleName = role ? (role.name || role.Name || '') : '';
      },
      (error: any) => {
        console.error('Role lookup failed:', error);
      }
    );
  }

  get displayName(): string {
    return (this.loggedInEmployee && (this.loggedInEmployee.fullName || this.loggedInEmployee.FullName)) ||
      this.loggedInUser.name || this.loggedInUser.userName || 'CAPS User';
  }

  get displayEmail(): string {
    return (this.loggedInEmployee && (this.loggedInEmployee.emailAddress || this.loggedInEmployee.EmailAddress)) ||
      this.loggedInUser.email || '';
  }

  get displayJobTitle(): string {
    return (this.loggedInEmployee && (this.loggedInEmployee.jobTitle || this.loggedInEmployee.JobTitle)) || '';
  }

  get displayRole(): string {
    return this.userRoleName || this.loggedInUser.role || 'Workspace Member';
  }

  get avatarInitial(): string {
    return this.displayName ? this.displayName.charAt(0).toUpperCase() : 'U';
  }

  private getEmptyForm(): any {
    const externalUserID = this.getExternalUserId(this.readCurrentUser());
    return {
      meetingId: 0,
      organizationID: this.organizationID || 0,
      meetingCode: '',
      title: '',
      description: '',
      meetingType: 'General',
      status: 'Scheduled',
      scheduledStartAt: this.toDateTimeLocal(new Date()),
      scheduledEndAt: this.toDateTimeLocal(new Date(Date.now() + 60 * 60 * 1000)),
      createdByExternalUserId: externalUserID,
      createdByEmail: this.displayEmail || this.loggedInUser.email || '',
      createdByName: this.displayName || 'CAPS User',
      updatedByUser: this.displayName || 'CAPS User'
    };
  }

  loadMeetings(isInitialLoad: boolean = false): void {
    if (!this.organizationID || this.organizationID <= 0) {
      this.errorMessage = 'A valid organization is required to load meetings.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.api.postUrlData(
      'MeetingSelectAllByOrganizationID?organizationID=' + encodeURIComponent(String(this.organizationID)),
      {}
    ).subscribe(
      (response: any) => {
        const rows = response && (response.meetingList || response.MeetingList);
        this.meetings = (Array.isArray(rows) ? rows : [])
          .map((item: any) => this.normalizeMeeting(item))
          .filter((item: Meeting) => !item.organizationID || item.organizationID === this.organizationID);
        this.loading = false;
        this.applyFilters();

        // One automatic retry on first entry handles a transient production
        // response while the login/session context is becoming available.
        if (isInitialLoad && !this.meetings.length) {
          setTimeout(() => this.loadMeetings(false), 1000);
        }
      },
      (error: any) => {
        console.error('MeetingSelectAll API error:', error);
        this.loading = false;

        if (isInitialLoad) {
          setTimeout(() => this.loadMeetings(false), 1000);
          return;
        }

        this.errorMessage = this.getErrorMessage(error, 'Unable to load meetings.');
      }
    );
  }

  private normalizeMeeting(item: any): Meeting {
    const updatedByUser = item.updatedByUser || item.UpdatedByUser || '';
    return {
      meetingId: Number(item.meetingId !== undefined ? item.meetingId : item.MeetingId) || 0,
      organizationID: Number(item.organizationID !== undefined ? item.organizationID : item.OrganizationID) || 0,
      meetingCode: item.meetingCode || item.MeetingCode || '',
      title: item.title || item.Title || '',
      description: item.description || item.Description || '',
      meetingType: item.meetingType || item.MeetingType || 'General',
      status: item.status || item.Status || 'Scheduled',
      scheduledStartAt: item.scheduledStartAt || item.ScheduledFrom || '',
      scheduledEndAt: item.scheduledEndAt || item.ScheduledTo || null,
      createdByExternalUserId: item.createdByExternalUserId || item.CreatedByExternalUserId || '',
      createdByEmail: item.createdByEmail || item.CreatedByEmail || '',
      createdByName: updatedByUser || '—',
      updatedByUser: updatedByUser,
      startedAt: item.startedAt || item.StartedAt || null,
      endedAt: item.endedAt || item.EndedAt || null,
      cancelledAt: item.cancelledAt || item.CancelledAt || null,
      dateAdded: item.dateAdded || item.DateAdded || null,
      dateModified: item.dateModified || item.DateModified || null
    };
  }

  applyFilters(): void {
    const search = (this.searchText || '').trim().toLowerCase();

    this.filteredMeetings = this.meetings.filter((meeting: Meeting) => {
      const matchesSearch = !search ||
        (meeting.title || '').toLowerCase().indexOf(search) >= 0 ||
        (meeting.meetingCode || '').toLowerCase().indexOf(search) >= 0 ||
        (meeting.meetingType || '').toLowerCase().indexOf(search) >= 0 ||
        (meeting.createdByName || '').toLowerCase().indexOf(search) >= 0;

      const status = (meeting.status || '').toLowerCase();
      let matchesFilter = true;

      if (this.activeFilter === 'Upcoming') {
        matchesFilter = status === 'scheduled' || status === 'upcoming';
      } else if (this.activeFilter === 'Live') {
        matchesFilter = status === 'live';
      } else if (this.activeFilter === 'Ended') {
        matchesFilter = status === 'ended';
      } else if (this.activeFilter === 'Cancelled') {
        matchesFilter = status === 'cancelled';
      }

      return matchesSearch && matchesFilter;
    });

    this.filteredMeetings.sort((a: Meeting, b: Meeting) => {
      const first = new Date(a.scheduledStartAt).getTime() || 0;
      const second = new Date(b.scheduledStartAt).getTime() || 0;
      return first - second;
    });
  }

  setFilter(filter: string): void {
    this.activeFilter = filter;
    this.applyFilters();
  }

  openCreateForm(): void {
    if (!this.organizationID || this.organizationID <= 0) {
      this.errorMessage = 'No organization is selected. Select an organization in the header and try again.';
      return;
    }

    this.isEditMode = false;
    this.selectedMeeting = null;
    this.form = this.getEmptyForm();

    this.invitationRecipients = [];
    this.newRecipientName = '';
    this.newRecipientEmail = '';
    this.recipientFileName = '';

    this.endTimeManuallyChanged = false;
    this.form.status = 'Scheduled';
    this.form.organizationID = this.organizationID;
    this.form.meetingCode = this.generateMeetingCode();

    this.showForm = true;
    this.clearMessages();
  }

  openEditForm(meeting: Meeting): void {
    this.isEditMode = true;
    this.selectedMeeting = meeting;
    this.endTimeManuallyChanged = true;
    this.form = {
      meetingId: meeting.meetingId,
      organizationID: meeting.organizationID || this.organizationID,
      meetingCode: meeting.meetingCode || '',
      title: meeting.title || '',
      description: meeting.description || '',
      meetingType: meeting.meetingType || 'General',
      status: meeting.status || 'Scheduled',
      scheduledStartAt: this.toDateTimeLocal(meeting.scheduledStartAt),
      scheduledEndAt: meeting.scheduledEndAt ? this.toDateTimeLocal(meeting.scheduledEndAt) : '',
      createdByExternalUserId: meeting.createdByExternalUserId || '',
      createdByEmail: meeting.createdByEmail || '',
      createdByName: meeting.createdByName || '',
      updatedByUser: this.displayName || 'CAPS User'
    };
    this.invitationRecipients = [];
    this.newRecipientName = '';
    this.newRecipientEmail = '';
    this.recipientFileName = '';
    this.showForm = true;
    this.clearMessages();
  }

  onStartDateTimeChanged(): void {
    if (!this.endTimeManuallyChanged && this.form.scheduledStartAt) {
      const start = new Date(this.form.scheduledStartAt);
      if (!isNaN(start.getTime())) {
        this.form.scheduledEndAt = this.toDateTimeLocal(
          new Date(start.getTime() + 60 * 60 * 1000)
        );
      }
    }
  }

  onEndDateTimeChanged(): void {
    this.endTimeManuallyChanged = true;
  }

  get canChangeStatus(): boolean {
    const status = String(this.form.status || '').toLowerCase();
    return status === 'scheduled' || status === 'live';
  }

  getStatusOptions(): string[] {
    const status = String(this.form.status || '').toLowerCase();
    if (status === 'scheduled') { return ['Scheduled', 'Live', 'Cancelled']; }
    if (status === 'live') { return ['Live', 'Ended', 'Cancelled']; }
    return [this.form.status || 'Scheduled'];
  }

  closeForm(): void {
    if (!this.saving) {
      this.showForm = false;
    }
  }


  saveMeeting(): void {
    this.clearMessages();

    // 1. Validate organization
    if (!this.organizationID || this.organizationID <= 0) {
      this.errorMessage = 'No organization is selected. Select an organization and try again.';
      return;
    }

    // 2. Validate meeting title
    if (!this.form.title || !this.form.title.trim()) {
      this.errorMessage = 'Please enter a meeting title.';
      return;
    }

    // 3. Validate start date
    if (!this.form.scheduledStartAt) {
      this.errorMessage = 'Please select meeting start date and time.';
      return;
    }

    // 4. Validate end date
    if (
      this.form.scheduledEndAt &&
      new Date(this.form.scheduledEndAt).getTime() <=
      new Date(this.form.scheduledStartAt).getTime()
    ) {
      this.errorMessage =
        'Meeting end date and time must be later than the start date and time.';
      return;
    }

    const activeUserName =
      (this.displayName || this.loggedInUser.name || 'CAPS User').trim();

    const activeUserExternalID =
      this.getExternalUserId(this.readCurrentUser());

    if (!activeUserExternalID) {
      this.errorMessage =
        'Your CAPS login is missing the external user identity mapping. Please sign in again.';
      return;
    }

    // 5. Prepare existing meeting payload
    const payload: any = {
      MeetingId: this.isEditMode ? Number(this.form.meetingId) : 0,

      OrganizationID: this.isEditMode
        ? Number(this.form.organizationID || this.organizationID)
        : Number(this.organizationID),

      MeetingCode: this.form.meetingCode || this.generateMeetingCode(),

      Title: this.form.title.trim(),

      Description: this.form.description || '',

      MeetingType: this.form.meetingType || 'General',

      Status: this.isEditMode
        ? (this.form.status || 'Scheduled')
        : 'Scheduled',

      ScheduledFrom: this.toApiDateTime(this.form.scheduledStartAt),

      ScheduledTo: this.form.scheduledEndAt
        ? this.toApiDateTime(this.form.scheduledEndAt)
        : null,

      CreatedByExternalUserId: this.isEditMode
        ? (this.form.createdByExternalUserId || activeUserExternalID)
        : activeUserExternalID,

      CreatedByEmail: this.isEditMode
        ? (this.form.createdByEmail || this.displayEmail || '')
        : (this.displayEmail || this.loggedInUser.email || ''),

      UpdatedByUser: activeUserName
    };

    this.saving = true;

    const endpoint = this.isEditMode
      ? 'MeetingUpdate'
      : 'MeetingInsert';

    // 6. Save or update meeting
    this.api.postUrlData(endpoint, payload).subscribe(

      (response: any) => {

        const returnedId = Number(
          response && (
            response.MeetingId ||
            response.meetingId ||
            (
              response.data && (
                response.data.MeetingId ||
                response.data.meetingId
              )
            )
          )
        ) || 0;

        const meetingId = this.isEditMode
          ? Number(this.form.meetingId)
          : returnedId;

        if (!meetingId) {
          this.saving = false;

          this.errorMessage =
            'Meeting was saved, but MeetingId was not returned by the API.';

          this.loadMeetings();
          return;
        }

        // 7. If no recipients were entered, finish normally
        if (
          !this.invitationRecipients ||
          this.invitationRecipients.length === 0
        ) {
          this.saving = false;
          this.showForm = false;

          this.successMessage = this.isEditMode
            ? 'Meeting updated successfully.'
            : 'Meeting created successfully.';

          this.loadMeetings();
          return;
        }

        // 8. Prepare meeting invitation details
        const meetingUrl =
          window.location.origin +
          '/meeting/join/' +
          encodeURIComponent(payload.MeetingCode);

        const meetingDate = new Date(
          this.form.scheduledStartAt
        ).toLocaleString('en-IN', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        });

        // 9. Prepare JSON according to MeetingEmailAPI request model
        const invitationPayload = {
          meetingTitle: this.form.title.trim(),

          meetingDate: meetingDate,

          meetingUrl: meetingUrl,

          recipients: this.invitationRecipients.map(
            (recipient: any) => ({
              name: recipient.name,
              email: recipient.email
            })
          )
        };

        // 10. Send invitations
        this.api.postUrlData(
          'MeetingSendInvitations',
          invitationPayload
        ).subscribe(

          (emailResponse: any) => {

            this.saving = false;
            this.showForm = false;

            const sent = Number(
              emailResponse && emailResponse.Sent
            ) || 0;

            const failed = Number(
              emailResponse && emailResponse.FailedCount
            ) || 0;

            this.successMessage =
              (this.isEditMode
                ? 'Meeting updated successfully. '
                : 'Meeting created successfully. ') +
              sent + ' invitation(s) sent.' +
              (failed > 0
                ? ' ' + failed + ' invitation(s) failed.'
                : '');

            // Clear temporary recipients
            this.invitationRecipients = [];
            this.newRecipientName = '';
            this.newRecipientEmail = '';
            this.recipientFileName = '';

            this.loadMeetings();

          },

          (emailError: any) => {

            // Meeting remains saved even if email sending fails.
            this.saving = false;
            this.showForm = false;

            this.successMessage =
              'Meeting saved successfully, but invitation emails could not be sent.';

            console.error(
              'Meeting invitation error:',
              emailError
            );

            this.loadMeetings();
          }
        );
      },

      // 11. Meeting save error
      (error: any) => {

        this.saving = false;

        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to save meeting.'
        );
      }
    );
  }


  logout(): void {
    const confirmLogout = confirm('Are you sure you want to logout?');

    if (!confirmLogout) {
      return;
    }

    // Clear CAPS authentication session
    this.authService.logout();

    // Clear Meeting Dashboard / CAPS user context
    localStorage.removeItem('user');
    localStorage.removeItem('UserInfoID');
    localStorage.removeItem('FeedbackEmployee');
    localStorage.removeItem('ExternalUserId');
    localStorage.removeItem('currentOrgID');
    localStorage.removeItem('OrganizationID');
    localStorage.removeItem('currentOrgName');

    // Redirect to login page
    this.router.navigate(['/dashboard']);
  }

  deleteMeeting(meeting: Meeting): void {
    if (!confirm('Delete "' + meeting.title + '"?')) {
      return;
    }

    const url = 'MeetingDelete?meetingId=' + encodeURIComponent(String(meeting.meetingId));

    this.api.postUrlData(url, {}).subscribe(
      () => {
        this.successMessage = 'Meeting deleted successfully.';
        if (this.selectedMeeting && this.selectedMeeting.meetingId === meeting.meetingId) {
          this.selectedMeeting = null;
        }
        this.loadMeetings();
      },
      (error: any) => {
        this.errorMessage = this.getErrorMessage(error, 'Unable to delete meeting.');
      }
    );
  }

  viewMeeting(meeting: Meeting): void {
    this.selectedMeeting = meeting;
    this.resetMeetingInsights();
    this.loadMeetingInsights(meeting.meetingId);
  }

  private resetMeetingInsights(): void {
    this.meetingInsights = { attendees: [], questions: [] };
  }

  private loadMeetingInsights(meetingId: number): void {
    this.insightsLoading = true;
    forkJoin([
      this.api.postUrlData('MeetingAttendeeSelectAllByMeetingID?meetingId=' + encodeURIComponent(String(meetingId)), {}),
      this.api.postUrlData('MeetingQuestionSelectAllByMeetingID?meetingId=' + encodeURIComponent(String(meetingId)), {})
    ]).subscribe(
      (result: any[]) => {
        this.meetingInsights.attendees = this.readList(result[0], 'meetingAttendeeList', 'MeetingAttendeeList');
        this.meetingInsights.questions = this.readList(result[1], 'meetingQuestionList', 'MeetingQuestionList');
        this.insightsLoading = false;
      },
      (error: any) => {
        console.error('Meeting insights error:', error);
        this.insightsLoading = false;
        this.profileMessage = 'Meeting activity details could not be loaded.';
      }
    );
  }

  private readList(response: any, camelKey: string, pascalKey: string): any[] {
    const rows = response && (response[camelKey] || response[pascalKey]);
    return Array.isArray(rows) ? rows : [];
  }

  closeDetails(): void {
    this.selectedMeeting = null;
    this.resetMeetingInsights();
  }

  getCount(filter: string): number {
    if (filter === 'All') {
      return this.meetings.length;
    }

    return this.meetings.filter((meeting: Meeting) => {
      const status = (meeting.status || '').toLowerCase();
      if (filter === 'Upcoming') {
        return status === 'scheduled' || status === 'upcoming';
      }
      if (filter === 'Live') {
        return status === 'live';
      }
      if (filter === 'Ended') {
        return status === 'ended';
      }
      if (filter === 'Cancelled') {
        return status === 'cancelled';
      }
      return false;
    }).length;
  }

  getStatusClass(status: string): string {
    const value = (status || '').toLowerCase();
    if (value === 'live') { return 'status-live'; }
    if (value === 'ended') { return 'status-ended'; }
    if (value === 'cancelled') { return 'status-cancelled'; }
    return 'status-scheduled';
  }

  formatDate(value: string): string {
    if (!value) { return '—'; }
    const date = new Date(value);
    if (isNaN(date.getTime())) { return '—'; }
    return date.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
  }

  formatTime(value: string): string {
    if (!value) { return '—'; }
    const date = new Date(value);
    if (isNaN(date.getTime())) { return '—'; }
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  formatDateTime(value: string | null | undefined): string {
    if (!value) { return '—'; }
    const date = new Date(value);
    if (isNaN(date.getTime())) { return '—'; }
    return date.toLocaleString([], {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  trackByMeeting(index: number, meeting: Meeting): number {
    return meeting.meetingId;
  }

  private generateMeetingCode(): string {
    return 'CAPS-' + new Date().getTime().toString(36).toUpperCase();
  }

  private toDateTimeLocal(value: any): string {
    if (!value) { return ''; }
    const date = new Date(value);
    if (isNaN(date.getTime())) { return ''; }
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }

  private toApiDateTime(value: string): string {
    if (!value) { return ''; }
    return value.length === 16 ? value + ':00' : value;
  }

  private getErrorMessage(error: any, fallback: string): string {
    if (error && error.error) {
      if (typeof error.error === 'string') { return error.error; }
      if (error.error.message) { return error.error.message; }
      if (error.error.title) { return error.error.title; }
    }
    return fallback;
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
