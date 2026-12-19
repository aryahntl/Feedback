import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Api } from '../services/api';
import { AuthService } from '../services/auth.service';
import { forkJoin } from 'rxjs';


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
  timeZoneId: string;
  createdByExternalUserId: string;
  createdByName: string;
  createdByEmail: string;
  requireModeration: boolean;
  allowGuestAccess: boolean;
  allowQuestions: boolean;
  allowVoting: boolean;
  startedAt?: string | null;
  endedAt?: string | null;
  cancelledAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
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


  agendaItems: any[] = [];
  originalAgendaIds: number[] = [];
  presenterEmployees: any[] = [];
  presenterEmployeesLoading = false;

  newAgendaTitle = '';
  newAgendaDescription = '';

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

  errorMessage = '';
  successMessage = '';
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
  ) {}

  ngOnInit(): void {
    this.loadLoginContext();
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

    const stored = parse(localStorage.getItem('currentUser'));
    const membership = parse(sessionStorage.getItem('currentMembership'));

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
      pick(stored, ['OrganizationID', 'organizationID', 'OrganizationId']);

    const organizationName =
      pick(membership, ['OrganizationName', 'organizationName', 'OrganisationName', 'organisationName', 'Name']) ||
      pick(stored, ['OrganizationName', 'organizationName', 'OrganisationName', 'organisationName']);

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

  addAgendaItem(): void {
    const title = (this.newAgendaTitle || '').trim();

    if (!title) {
      return;
    }

    this.agendaItems.push({
      agendaId: 0,
      agendaTitle: title,
      description: (this.newAgendaDescription || '').trim(),
      displayOrder: this.agendaItems.length + 1,
      status: 'Pending',
      presenterAttendeeId: null
    });

    this.newAgendaTitle = '';
    this.newAgendaDescription = '';
  }

  getPresenterName(employeeId: any): string {
    if (employeeId === null || employeeId === undefined || employeeId === '') {
      return 'No presenter assigned';
    }

    const selected = this.presenterEmployees.find((employee: any) =>
      Number(employee.employeeID !== undefined ? employee.employeeID : employee.EmployeeID) === Number(employeeId)
    );

    return selected ? (selected.fullName || selected.FullName || 'Employee') : ('Employee #' + employeeId);
  }

  removeAgendaItem(index: number): void {
    if (index < 0 || index >= this.agendaItems.length) {
      return;
    }

    this.agendaItems.splice(index, 1);

    this.agendaItems.forEach((item, i) => {
      item.displayOrder = i + 1;
    });
  }

  private loadAgendaItemsForEdit(meetingId: number): void {
    this.api.postUrlData(
      'MeetingAgendaSelectAllByMeetingID?meetingId=' +
      encodeURIComponent(String(meetingId)),
      {}
    ).subscribe(
      (response: any) => {
        const rows = response &&
          (response.meetingAgendaList || response.MeetingAgendaList);

        this.agendaItems = (Array.isArray(rows) ? rows : []).map(
          (item: any) => ({
            agendaId: Number(item.agendaId || item.AgendaId || 0),
            agendaTitle: item.agendaTitle || item.AgendaTitle || '',
            description: item.description || item.Description || '',
            displayOrder: Number(item.displayOrder || item.DisplayOrder || 0),
            status: item.status || item.Status || 'Pending',
            presenterAttendeeId:
              item.presenterAttendeeId || item.PresenterAttendeeId || null
          })
        );

        this.originalAgendaIds = this.agendaItems
          .filter(item => item.agendaId > 0)
          .map(item => item.agendaId);
      },
      (error: any) => {
        console.error('Agenda loading error:', error);
        this.agendaItems = [];
        this.originalAgendaIds = [];
        this.errorMessage = 'Unable to load existing meeting agenda.';
      }
    );
  }


  private saveAgendaItems(meetingId: number, onComplete: () => void): void {

    const requests: any[] = [];

    // Insert new agenda items or update existing ones.
    this.agendaItems.forEach((item: any, index: number) => {

      const payload = {
        AgendaId: Number(item.agendaId || 0),
        MeetingId: meetingId,
        AgendaTitle: item.agendaTitle,
        Description: item.description || null,
        DisplayOrder: index + 1,
        Status: item.status || 'Pending',
        // This field stores Employee.EmployeeID (not MeetingAttendee.UserId).
      PresenterAttendeeId: item.presenterAttendeeId !== null && item.presenterAttendeeId !== undefined && item.presenterAttendeeId !== ''
        ? Number(item.presenterAttendeeId)
        : null,
        CreatedAt: new Date().toISOString(),
        UpdatedAt: new Date().toISOString()
      };

      if (item.agendaId > 0) {
        requests.push(
          this.api.postUrlData('MeetingAgendaUpdate', payload)
        );
      } else {
        requests.push(
          this.api.postUrlData('MeetingAgendaInsert', payload)
        );
      }
    });

    // Delete agenda items removed during editing.
    const currentIds = this.agendaItems
      .filter((item: any) => item.agendaId > 0)
      .map((item: any) => item.agendaId);

    const deletedIds = this.originalAgendaIds.filter(
      (id: number) => currentIds.indexOf(id) === -1
    );

    deletedIds.forEach((id: number) => {
      requests.push(
        this.api.postUrlData(
          'MeetingAgendaDelete?agendaId=' +
          encodeURIComponent(String(id)),
          {}
        )
      );
    });

    if (!requests.length) {
      onComplete();
      return;
    }

    forkJoin(requests).subscribe(
      () => onComplete(),
      (error: any) => {
        console.error('Agenda save error:', error);
        this.saving = false;
        this.errorMessage =
          'Meeting was saved, but some agenda items could not be saved. Please check the agenda and retry.';
      }
    );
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

    if (!meeting) {
      return;
    }

    const agenda = this.meetingInsights.agenda || [];

    const organizationName =
      meeting.organizationName ||
      this.organizationName ||
      '';

    const meetingDate = meeting.scheduledStartAt
      ? new Date(meeting.scheduledStartAt).toLocaleDateString(
        'en-GB',
        {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        }
      )
      : 'Not specified';

    const agendaText = agenda.length
      ? agenda.map((item: any, index: number) => {
        const title =
          item.agendaTitle ||
          item.AgendaTitle ||
          item.title ||
          item.Title ||
          'Untitled Agenda';

        return `${index + 1}. ${title}`;
      }).join('\n')
      : 'Agenda will be shared soon.';

    const meetingLink = this.getMeetingLink(meeting);

    const invitationText =
      'CAPS.AI – Meeting Invitation\n\n' +

      'Meeting: ' + meeting.title + '\n\n' +

      'Organization: ' + organizationName + '\n\n' +

      'Date: ' + meetingDate + '\n\n' +

      'Meeting Agenda:\n\n' +
      agendaText + '\n\n' +

      'Join Meeting:\n\n' +
      meetingLink;

    this.copyTextToClipboard(invitationText);
  }

  private copyTextToClipboard(text: string): void {

    const clipboard = navigator.clipboard;

    if (clipboard && clipboard.writeText) {

      clipboard.writeText(text).then(
        () => {
          this.copyLinkMessage = 'Meeting invitation copied successfully!';
        },
        () => {
          this.copyTextFallback(text);
        }
      );

    } else {
      this.copyTextFallback(text);
    }
  }

  private copyTextFallback(text: string): void {

    const textArea = document.createElement('textarea');

    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    textArea.style.top = '0';

    document.body.appendChild(textArea);

    textArea.focus();
    textArea.select();

    try {
      const copied = document.execCommand('copy');

      this.copyLinkMessage = copied
        ? 'Meeting invitation copied successfully!'
        : 'Unable to copy meeting invitation.';
    } catch (error) {
      this.copyLinkMessage = 'Unable to copy meeting invitation.';
    }

    document.body.removeChild(textArea);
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
    

    if (!this.organizationName) {
      this.profileLoading = false;
      this.errorMessage = 'Organization name was not returned in the active login membership.';
      return;
    }

    this.profileLoading = false;
    this.errorMessage = '';

    // Keep the active login membership available to this dashboard session.
    localStorage.setItem('currentOrgID', String(this.organizationID));
    localStorage.setItem('currentOrgName', this.organizationName);

    this.form = this.getEmptyForm();
    this.contextLoaded = true;

    this.loadEmployeeDetails();
    this.loadMeetings();
  }

  private loadEmployeeDetails(): void {
    this.presenterEmployeesLoading = true;
    this.api.postUrlData(
      'EmployeeSelectAllByOrganizationID?organizationID=' + encodeURIComponent(String(this.organizationID)),
      {}
    ).subscribe(
      (response: any) => {
        const rows = response && (response.employeeList || response.EmployeeList);
        const employees = Array.isArray(rows) ? rows : [];

        // PresenterAttendeeId is intentionally populated with EmployeeID.
        this.presenterEmployees = employees.filter((item: any) => {
          const active = item.isActive !== undefined ? item.isActive : item.IsActive;
          return active === undefined || active === null || active === true || active === 1 || active === '1';
        }).sort((a: any, b: any) => {
          const aName = String(a.fullName || a.FullName || '').toLowerCase();
          const bName = String(b.fullName || b.FullName || '').toLowerCase();
          return aName.localeCompare(bName);
        });

        let employee = employees.find((item: any) =>
          Number(item.employeeID !== undefined ? item.employeeID : item.EmployeeID) === this.employeeID
        );

        if (!employee && this.loggedInUser.email) {
          const loginEmail = String(this.loggedInUser.email).toLowerCase();
          employee = employees.find((item: any) =>
            String(item.emailAddress || item.EmailAddress || '').toLowerCase() === loginEmail
          );
        }

        this.presenterEmployeesLoading = false;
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
        this.presenterEmployeesLoading = false;
        this.presenterEmployees = [];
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
      timeZoneId: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
      createdByExternalUserId: externalUserID,
      createdByName: this.displayName,
      createdByEmail: this.displayEmail,
      requireModeration: false,
      allowGuestAccess: true,
      allowQuestions: true,
      allowVoting: false
    };
  }

  loadMeetings(): void {
    if (!this.organizationID || this.organizationID <= 0) {
      this.errorMessage = 'A valid organization is required to load meetings.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.api.postUrlData(
      'MeetingSelectAll?organizationID=' + encodeURIComponent(String(this.organizationID)),
      {}
    ).subscribe(
      (response: any) => {
        const rows = response && (response.meetingList || response.MeetingList);
        this.meetings = (Array.isArray(rows) ? rows : [])
          .map((item: any) => this.normalizeMeeting(item))
          .filter((item: Meeting) => !item.organizationID || item.organizationID === this.organizationID);
        this.loading = false;
        this.applyFilters();
      },
      (error: any) => {
        console.error('MeetingSelectAll API error:', error);
        this.loading = false;
        this.errorMessage = this.getErrorMessage(error, 'Unable to load meetings.');
      }
    );
  }

  private normalizeMeeting(item: any): Meeting {
    return {
      meetingId: Number(item.meetingId !== undefined ? item.meetingId : item.MeetingId) || 0,
      organizationID: Number(item.organizationID !== undefined ? item.organizationID : item.OrganizationID) || 0,
      meetingCode: item.meetingCode || item.MeetingCode || '',
      title: item.title || item.Title || '',
      description: item.description || item.Description || '',
      meetingType: item.meetingType || item.MeetingType || 'General',
      status: item.status || item.Status || 'Scheduled',
      scheduledStartAt: item.scheduledStartAt || item.ScheduledStartAt || '',
      scheduledEndAt: item.scheduledEndAt || item.ScheduledEndAt || null,
      timeZoneId: item.timeZoneId || item.TimeZoneId || 'Asia/Kolkata',
      createdByExternalUserId: item.createdByExternalUserId || item.CreatedByExternalUserId || '',
      createdByName: item.createdByName || item.CreatedByName || '',
      createdByEmail: item.createdByEmail || item.CreatedByEmail || '',
      requireModeration: !!(item.requireModeration !== undefined ? item.requireModeration : item.RequireModeration),
      allowGuestAccess: !!(item.allowGuestAccess !== undefined ? item.allowGuestAccess : item.AllowGuestAccess),
      allowQuestions: !!(item.allowQuestions !== undefined ? item.allowQuestions : item.AllowQuestions),
      allowVoting: !!(item.allowVoting !== undefined ? item.allowVoting : item.AllowVoting),
      startedAt: item.startedAt || item.StartedAt || null,
      endedAt: item.endedAt || item.EndedAt || null,
      cancelledAt: item.cancelledAt || item.CancelledAt || null,
      createdAt: item.createdAt || item.CreatedAt || '',
      updatedAt: item.updatedAt || item.UpdatedAt || ''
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
    this.endTimeManuallyChanged = false;
    this.form.status = 'Scheduled';
    this.form.organizationID = this.organizationID;
    this.form.meetingCode = this.generateMeetingCode();
    this.showForm = true;
    this.clearMessages();
    this.agendaItems = [];
    this.originalAgendaIds = [];
    this.newAgendaTitle = '';
    this.newAgendaDescription = '';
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
      // Preserve lifecycle status while editing ordinary meeting details.
      status: meeting.status || 'Scheduled',
      scheduledStartAt: this.toDateTimeLocal(meeting.scheduledStartAt),
      scheduledEndAt: meeting.scheduledEndAt ? this.toDateTimeLocal(meeting.scheduledEndAt) : '',
      timeZoneId: meeting.timeZoneId || 'Asia/Kolkata',
      createdByExternalUserId: meeting.createdByExternalUserId || '',
      createdByName: meeting.createdByName || '',
      createdByEmail: meeting.createdByEmail || '',
      requireModeration: !!meeting.requireModeration,
      allowGuestAccess: !!meeting.allowGuestAccess,
      allowQuestions: !!meeting.allowQuestions,
      allowVoting: !!meeting.allowVoting
    };
    this.agendaItems = [];
    this.originalAgendaIds = [];
    this.newAgendaTitle = '';
    this.newAgendaDescription = '';

    this.showForm = true;
    this.clearMessages();

    this.loadAgendaItemsForEdit(meeting.meetingId);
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

    if (!this.organizationID || this.organizationID <= 0) {
      this.errorMessage = 'No organization is selected. Select an organization in the header and try again.';
      return;
    }

    // 1. Validate meeting details
    if (!this.form.title || !this.form.title.trim()) {
      this.errorMessage = 'Please enter a meeting title.';
      return;
    }

    if (!this.form.scheduledStartAt) {
      this.errorMessage = 'Please select meeting start date and time.';
      return;
    }

    if (
      !this.form.createdByExternalUserId ||
      !String(this.form.createdByExternalUserId).trim()
    ) {
      this.errorMessage =
        'Organizer external user ID is required. Check the CAPS login identity mapping.';
      return;
    }

    if (
      this.form.scheduledEndAt &&
      new Date(this.form.scheduledEndAt).getTime() <=
      new Date(this.form.scheduledStartAt).getTime()
    ) {
      this.errorMessage =
        'Meeting end date and time must be later than the start date and time.';
      return;
    }

    // 2. Get organizer identity
    const organizerExternalUserID = this.getExternalUserId(this.readCurrentUser());

    if (
      !organizerExternalUserID ||
      !String(organizerExternalUserID).trim()
    ) {
      this.errorMessage =
        'Your CAPS login is missing the external user identity mapping. Please contact the administrator.';
      return;
    }

    // 3. Prepare meeting payload
    const payload: any = {
      MeetingId: this.isEditMode
        ? Number(this.form.meetingId)
        : 0,

      // On edit keep the meeting's own organization; on create use the selected one.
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

      ScheduledStartAt: this.toApiDateTime(
        this.form.scheduledStartAt
      ),

      ScheduledEndAt: this.form.scheduledEndAt
        ? this.toApiDateTime(this.form.scheduledEndAt)
        : null,

      TimeZoneId: this.form.timeZoneId || 'Asia/Kolkata',

      // On edit the original organizer stays; on create it is the logged-in CAPS user.
      CreatedByExternalUserId: String(
        (this.isEditMode && this.form.createdByExternalUserId) || organizerExternalUserID
      ).trim(),

      CreatedByName: (this.isEditMode && this.form.createdByName) || this.displayName || '',
      CreatedByEmail: (this.isEditMode && this.form.createdByEmail) || this.displayEmail || '',

      RequireModeration: !!this.form.requireModeration,
      AllowGuestAccess: !!this.form.allowGuestAccess,
      AllowQuestions: !!this.form.allowQuestions,
      AllowVoting: !!this.form.allowVoting,
    CreatedAt: (this.isEditMode && this.form.createdAt) || new Date().toISOString(),
      UpdatedAt: new Date().toISOString()
  };

    // 4. Save meeting
    this.saving = true;

    const endpoint = this.isEditMode
      ? 'MeetingsUpdate'
      : 'MeetingsInsert';

    this.api.postUrlData(endpoint, payload).subscribe(

      (response: any) => {

        // 5. Get MeetingId from API response
        const meetingId = Number(
          response &&
          (
            response.MeetingId ||
            response.meetingId
          )
        ) || Number(this.form.meetingId || 0);

        if (!meetingId || meetingId <= 0) {
          this.saving = false;
          this.errorMessage =
            'Meeting was saved, but MeetingId was not returned by the API.';
          return;
        }

        // Preserve the ID if agenda saving needs to be retried.
        this.form.meetingId = meetingId;

        // 6. Save agenda items against the MeetingId
        this.saveAgendaItems(meetingId, () => {

          // 7. Everything saved successfully
          this.saving = false;
          this.showForm = false;

          this.successMessage = this.isEditMode
            ? 'Meeting and agenda updated successfully.'
            : 'Meeting and agenda created successfully.';

          // Reset agenda state
          this.originalAgendaIds = [];
          this.agendaItems = [];
          this.newAgendaTitle = '';
          this.newAgendaDescription = '';

          // Refresh meeting list
          this.loadMeetings();
        });
      },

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
    this.router.navigate(['/login']);
  }

  deleteMeeting(meeting: Meeting): void {
    if (!confirm('Delete "' + meeting.title + '"?')) {
      return;
    }

    const url = 'MeetingsDelete?meetingId=' + encodeURIComponent(String(meeting.meetingId));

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
    this.meetingInsights = {
      attendees: [],
      agenda: [],
      invitations: [],
      questions: [],
      answers: []
    };
  }

  private loadMeetingInsights(meetingId: number): void {
    this.insightsLoading = true;

    // Array form is compatible with older RxJS versions commonly used by Angular 8.
    forkJoin([
      this.api.postUrlData(
        'MeetingAttendeesSelectAllByMeetingId?meetingId=' + encodeURIComponent(String(meetingId)), {}
      ),
      this.api.postUrlData(
        'MeetingAgendaSelectAllByMeetingID?meetingId=' + encodeURIComponent(String(meetingId)), {}
      ),
      this.api.postUrlData(
        'MeetingInvitationsSelectAllByMeetingId?meetingId=' + encodeURIComponent(String(meetingId)), {}
      ),
      this.api.postUrlData(
        'MeetingQuestionsSelectAllByQuery?Query=meetingId=' + encodeURIComponent(String(meetingId))+ '& meetingId', {}
      ),
      this.api.postUrlData(
        'MeetingQuestionAnswersSelectAllByQuery?Query?Query=meetingId=' + encodeURIComponent(String(meetingId)) + '& meetingId', {}
      )
    ]).subscribe(
      (result: any[]) => {
        this.meetingInsights.attendees = this.readList(result[0], 'meetingAttendeeList', 'MeetingAttendeeList');
        this.meetingInsights.agenda = this.readList(result[1], 'meetingAgendaList', 'MeetingAgendaList');
        this.meetingInsights.invitations = this.readList(result[2], 'meetingInvitationList', 'MeetingInvitationList');
        this.meetingInsights.questions = this.readList(result[3], 'meetingQuestionList', 'MeetingQuestionList');
        this.meetingInsights.answers = this.readList(result[4], 'meetingQuestionAnswerList', 'MeetingQuestionAnswerList');
        this.insightsLoading = false;
      },
      (error: any) => {
        console.error('Meeting insights error:', error);
        this.insightsLoading = false;
        this.profileMessage = 'Some meeting activity details could not be loaded.';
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
