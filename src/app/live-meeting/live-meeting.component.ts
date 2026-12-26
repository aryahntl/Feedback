import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Api } from '../services/api';
import { Subscription, interval } from 'rxjs';

interface MeetingInfo {
  meetingId: number;
  organizationID?: number;
  meetingCode: string;
  title: string;
  description?: string;
  meetingType?: string;
  createdByEmail?: string;
  status: string;
  scheduledStartAt?: string;
  scheduledEndAt?: string;
  allowGuestAccess?: boolean;
  allowQuestions?: boolean;
  requireModeration?: boolean;
  createdByExternalUserId?: string;
}

@Component({
  selector: 'app-live-meeting',
  templateUrl: './live-meeting.component.html',
  styleUrls: ['./live-meeting.component.css']
})
export class LiveMeetingComponent implements OnInit, OnDestroy {
  private readonly endpoints = {
    meetingsAll: 'MeetingSelectAll',
    attendeesInsert: 'MeetingAttendeeInsert',
    attendeesByMeeting: 'MeetingAttendeeSelectAllByMeetingID?meetingId=',
    questionsByMeeting: 'MeetingQuestionSelectAllByMeetingID?meetingId=',
    submitQuestion: 'MeetingQuestionInsert',
    updateQuestion: 'MeetingQuestionUpdate',
    updateMeeting: 'MeetingUpdate'
  };

  meetingAttendeeUserId: number = 0;
  meetingCode = '';
  meeting: MeetingInfo | null = null;
  isOrganizer = false;
  joined = false;
  participantType: 'guest' | 'employee' = 'guest';

  guestName = '';
  guestEmail = '';
  guestPhone = '';
  guestOrganization = '';
  participant: any = null;
  participantLoading = false;
  participantError = '';
  participantFound = false;
  roleLoaded = false;
  loading = true;
  busy = false;
  private _error = '';
  private _notice = '';
  private messageTimer: any = null;

  get error(): string { return this._error; }
  set error(value: string) {
    this._error = value || '';
    this.scheduleMessageDismiss();
  }

  get notice(): string { return this._notice; }
  set notice(value: string) {
    this._notice = value || '';
    this.scheduleMessageDismiss();
  }
  connectionLabel = 'Connecting';

  questionText = '';
  questionPriority = 'Normal';
  questionModalOpen = false;
  questionPreviewOpen = false;
  questionPreviewText = '';
  profileMenuOpen = false;

  questions: any[] = [];
  answers: any[] = [];
  attendees: any[] = [];
  emailHistory: any[] = [];
  currentQuestion: any = null;
  speakingSeconds = 0;
  summaryVisible = false;
  emailHistoryVisible = false;
  summaryText = '';

  private refreshSubscription: Subscription | null = null;
  private timerSubscription: Subscription | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: Api
  ) { }

  ngOnInit(): void {
    this.meetingCode = this.route.snapshot.paramMap.get('meetingCode') || '';
    this.restoreJoinedParticipant();
    this.detectOrganizer();
    this.loadMeeting();

    // Polling keeps the question queue synchronized until SignalR is introduced.
    this.refreshSubscription = interval(4000).subscribe(() => {
      if (this.meeting && this.joined) {
        this.refreshMeetingStatus();
        if (!this.isMeetingEnded()) {
          this.refreshActivity(false);
        }
      }
    });

    this.timerSubscription = interval(1000).subscribe(() => {
      if (this.currentQuestion && this.currentQuestion._startedAt) {
        this.speakingSeconds = Math.max(
          0,
          Math.floor((Date.now() - this.currentQuestion._startedAt) / 1000)
        );
      }
    });
  }

  ngOnDestroy(): void {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
    if (this.messageTimer) {
      clearTimeout(this.messageTimer);
      this.messageTimer = null;
    }
  }

  private scheduleMessageDismiss(): void {
    if (this.messageTimer) {
      clearTimeout(this.messageTimer);
    }

    if (!this._error && !this._notice) {
      return;
    }

    this.messageTimer = setTimeout(() => {
      this._error = '';
      this._notice = '';
      this.messageTimer = null;
    }, 4500);
  }

  private participantStorageKey(): string {
    return 'capsMeetingParticipant_' + this.meetingCode;
  }


  private restoreJoinedParticipant(): void {
    if (!this.meetingCode) {
      return;
    }

    const saved = sessionStorage.getItem(this.participantStorageKey());

    if (!saved) {
      return;
    }

    try {
      this.participant = JSON.parse(saved);

      this.meetingAttendeeUserId = Number(
        this.participant &&
          this.participant.meetingAttendeeUserId
          ? this.participant.meetingAttendeeUserId
          : 0
      );

      this.joined = !!(
        this.participant &&
        this.meetingAttendeeUserId > 0
      );

      this.participantFound = !!this.participant;
    } catch (e) {
      sessionStorage.removeItem(this.participantStorageKey());
      this.participant = null;
      this.meetingAttendeeUserId = 0;
      this.joined = false;
      this.participantFound = false;
    }
  }
  private readStoredObject(key: string): any {
    try {
      return JSON.parse(
        localStorage.getItem(key) ||
        sessionStorage.getItem(key) ||
        '{}'
      ) || {};
    } catch (e) {
      return {};
    }
  }

  private initializeAuthenticatedEmployee(): void {

    if (this.joined || this.participant) {
      return;
    }

    const currentUser = this.readStoredObject('currentUser');

    const membership =
      this.readStoredObject('currentMembership');

    const loginType = String(
      membership.LoginType ||
      membership.loginType ||
      currentUser.LoginType ||
      currentUser.loginType ||
      ''
    ).toLowerCase();

    // Do not treat a logged-in CAPS customer as an employee.
    if (loginType === 'customer') {
      return;
    }

    const profile = Object.assign(
      {},
      currentUser,
      membership
    );

    const externalUserId = String(
      profile.ExternalUserId ||
      profile.externalUserId ||
      profile.UserInfoID ||
      profile.userInfoID ||
      profile.UserID ||
      profile.userID ||
      profile.EmployeeID ||
      profile.employeeID ||
      ''
    );

    // No valid CAPS employee session.
    if (!externalUserId) {
      return;
    }

    const name =
      profile.UserName ||
      profile.userName ||
      profile.FullName ||
      profile.fullName ||
      profile.Name ||
      profile.name ||
      '';

    const email =
      profile.EmailID ||
      profile.emailID ||
      profile.Email ||
      profile.email ||
      '';

    // Do not silently create an incomplete employee attendee.
    if (!name || !email) {
      this.participantError =
        'Unable to retrieve your complete CAPS employee profile. Please contact the administrator.';
      return;
    }

    this.participantType = 'employee';

    this.participant = {
      participantType: 'Employee',

      participantId:
        profile.EmployeeID ||
        profile.employeeID ||
        profile.UserInfoID ||
        profile.userInfoID ||
        profile.UserID ||
        profile.userID ||
        0,

      externalUserId: externalUserId,

      meetingAttendeeUserId: 0,

      name: name,
      email: email,
      profilePhotoUrl:
        profile.ProfilePhotoUrl || profile.profilePhotoUrl ||
        profile.ProfileImageUrl || profile.profileImageUrl ||
        profile.PhotoUrl || profile.photoUrl || profile.ImageUrl || profile.imageUrl || '',

      phoneNumber:
        profile.PhoneNumber ||
        profile.phoneNumber ||
        '',

      organizationID:
        profile.OrganizationID ||
        profile.organizationID ||
        localStorage.getItem('currentOrgID') ||
        0,

      organizationName:
        profile.OrganizationName ||
        profile.organizationName ||
        localStorage.getItem('currentOrgName') ||
        '',

      canAnswerQuestions:
        profile.CanAnswerQuestions === true ||
        profile.canAnswerQuestions === true
    };

    this.participantFound = true;

    // Automatically register and join the meeting.
    this.joinMeeting();
  }

  joinAsGuest(): void {

    this.participantError = '';

    const name = (this.guestName || '').trim();
    const email = (this.guestEmail || '').trim();
    const phone = (this.guestPhone || '').trim();
    const organization = (this.guestOrganization || '').trim();

    if (!name || !email || !phone || !organization) {
      this.participantError =
        'Please fill in all the required details.';
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      this.participantError =
        'Please enter a valid email address.';
      return;
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(phone)) {
      this.participantError =
        'Please enter a valid phone number.';
      return;
    }

    if (!this.meeting) {
      this.participantError =
        'Meeting information is not available.';
      return;
    }

    if (this.meeting.allowGuestAccess === false) {
      this.participantError =
        'Guest access is disabled for this meeting.';
      return;
    }

    // Generate a unique meeting-specific guest identity.
    const guestId =
      'GUEST-' +
      this.meeting.meetingId +
      '-' +
      Date.now() +
      '-' +
      Math.floor(Math.random() * 1000000);

    this.participant = {

      participantType: 'Guest',

      participantId: 0,

      externalUserId: guestId,

      meetingAttendeeUserId: 0,

      name: name,
      email: email,
      profilePhotoUrl: '',
      phoneNumber: phone,

      organizationID: 0,
      organizationName: organization,

      canAnswerQuestions: false
    };

    this.participantType = 'guest';

    this.joinMeeting();
  }

  registerMeetingAttendee(participant: any): void {
    if (!this.meeting || !participant) {
      this.error = 'Meeting or participant information is missing.';
      return;
    }

    const externalUserId = String(participant.externalUserId || '').trim();
    if (!externalUserId) {
      this.error = 'Participant identity is missing.';
      return;
    }

    const payload = {
      MeetingId: this.meeting.meetingId,
      ParticipantType: participant.participantType === 'Guest' ? 'Guest' : 'Registered',
      ExternalUserId: externalUserId,
      Name: participant.name || 'Unknown Participant',
      Email: participant.email || null,
      Organization: participant.organizationName || null,
      Role: this.isOrganizer ? 'Organizer' : 'Attendee',
      DateJoined: new Date().toISOString(),
      SessionTokenExpire: null,
      DateAdded: new Date().toISOString(),
      DateModified: null,
      UpdatedByUser: participant.name || 'Meeting User'
    };

    this.busy = true;
    this.error = '';

    this.api.postUrlData(this.endpoints.attendeesInsert, payload).subscribe(
      (response: any) => {
        const attendeeId = Number(
          typeof response === 'number' || typeof response === 'string'
            ? response
            : response && (
              response.MeetingAttendeeId || response.meetingAttendeeId ||
              response.MeetingAttendeeID || response.meetingAttendeeID ||
              response.Result || response.result || response.Data || response.data
            )
        );

        if (!attendeeId || attendeeId <= 0) {
          this.busy = false;
          this.error = 'Attendee registration did not return MeetingAttendeeId.';
          return;
        }

        this.meetingAttendeeUserId = attendeeId;
        this.participant.meetingAttendeeUserId = attendeeId;
        this.joined = true;
        this.participantFound = true;
        sessionStorage.setItem(this.participantStorageKey(), JSON.stringify(this.participant));
        this.participantError = '';
        this.busy = false;
        this.notice = 'You have joined the meeting successfully.';

        if (this.isOrganizer) {
          this.startMeetingIfOrganizer();
        }

        this.refreshActivity(true);
      },
      (err: any) => {
        this.busy = false;
        this.error = this.getError(err, 'Attendee registration failed.');
      }
    );
  }

  joinMeeting(): void {
    if (!this.meeting || !this.participant) {
      this.participantError =
        'Please validate your participant details first.';
      return;
    }

    if (this.busy || this.joined) {
      return;
    }

    // Reuse a previously registered attendee ID.
    const existingAttendeeId = Number(
      this.participant.meetingAttendeeUserId || 0
    );

    if (existingAttendeeId > 0) {
      this.meetingAttendeeUserId = existingAttendeeId;
      this.joined = true;

      sessionStorage.setItem(
        this.participantStorageKey(),
        JSON.stringify(this.participant)
      );

      this.participantError = '';
      this.refreshActivity(true);
      return;
    }

    // Register attendee before allowing meeting participation.
    this.registerMeetingAttendee(this.participant);
  }




  leaveParticipantSession(): void {
    if (!confirm('Are you sure you want to leave this meeting?')) {
      return;
    }

    // Keep the attendee session so the same participant can rejoin without
    // creating a duplicate MeetingAttendee record.
    this.joined = false;
    this.currentQuestion = null;
    this.speakingSeconds = 0;
    this.error = '';
    this.notice = '';
    this.router.navigate(['/dashboard']);
  }



  canAnswerQuestions(): boolean {
    return this.isOrganizer ||
      !!(this.participant && this.participant.canAnswerQuestions === true);
  }
  answerQuestionFromQueue(question: any): void {

    console.log('TAKE QUESTION BUTTON CLICKED');
    console.log('Question:', question);
    console.log('Organizer:', this.isOrganizer);
    console.log('Busy:', this.busy);
    console.log('Current Question:', this.currentQuestion);

    if (!this.isOrganizer) {
      this.error = 'Organizer permission is missing.';
      return;
    }

    if (!question) {
      this.error = 'Question information is missing.';
      return;
    }

    if (this.busy) {
      this.error = 'Another operation is running.';
      return;
    }

    if (this.currentQuestion) {
      this.error = 'Another question is already active.';
      return;
    }

    this.changeQuestionStatus(question, 'InProgress', () => {
      this.setCurrent(question);
      this.refreshActivity(true);
    });
  }


  pickNext(): void {

    console.log('PICK NEXT BUTTON CLICKED');
    console.log('Organizer:', this.isOrganizer);
    console.log('Busy:', this.busy);
    console.log('Pending Questions:', this.pendingQuestions);
    console.log('Current Question:', this.currentQuestion);

    if (!this.isOrganizer) {
      this.error = 'Organizer permission is missing.';
      return;
    }

    if (this.busy) {
      this.error = 'Another operation is running.';
      return;
    }

    if (this.currentQuestion) {
      this.error = 'A question is already active.';
      return;
    }

    const next = this.pendingQuestions
      .slice()
      .sort((a, b) =>
        this.priorityRank(a) - this.priorityRank(b) ||
        this.createdTime(a) - this.createdTime(b)
      )[0];

    if (!next) {
      this.notice = 'No pending questions available.';
      return;
    }

    console.log('Selected question:', next);

    this.changeQuestionStatus(next, 'InProgress', () => {
      this.setCurrent(next);
      this.refreshActivity(true);
    });
  }

  private detectOrganizer(): void {
    const externalId = this.currentExternalUserId();
    const organizerId = this.meeting && this.meeting.createdByExternalUserId;

    this.isOrganizer = !!externalId && !!organizerId &&
      externalId === String(organizerId);

    this.roleLoaded = true;
  }

  // Logged-in user's external id: the join-page login (sessionStorage) first, then the
  // CAPS login saved in localStorage "currentUser". UserInfoID for an employee, CustomerID for a customer.
  private currentExternalUserId(): string {
    const read = (text: string | null): any => {
      try { return text ? (JSON.parse(text) || {}) : {}; } catch (e) { return {}; }
    };
    const sources = [
      read(sessionStorage.getItem('currentMembership')),
      read(localStorage.getItem('currentUser'))
    ];

    for (let i = 0; i < sources.length; i++) {
      const u = sources[i];
      const customer = String(u.LoginType || u.loginType || '').toLowerCase() === 'customer';
      const id = u.ExternalUserId || u.externalUserId ||
        (customer
          ? (u.CustomerID || u.customerID || u.UserInfoID || u.userInfoID)
          : (u.UserInfoID || u.userInfoID || u.CustomerID || u.customerID)) || '';

      if (id) {
        return String(id);
      }
    }

    return '';
  }

  private loadMeeting(): void {
    this.loading = true;

    if (!/^[A-Za-z0-9_-]+$/.test(this.meetingCode)) {
      this.error = 'Invalid meeting code.';
      this.loading = false;
      return;
    }

    this.api.postUrlData(this.endpoints.meetingsAll, {}).subscribe(
      (res: any) => {
        const rows = this.unwrapList(res, ['meetingList', 'MeetingList']);
        const row = rows.find((item: any) =>
          String(item.meetingCode || item.MeetingCode || '').toLowerCase() === this.meetingCode.toLowerCase()
        );

        if (!row) {
          this.error = 'Meeting was not found.';
          this.loading = false;
          return;
        }

        this.meeting = this.normalizeMeeting(row);
        this.restoreJoinedParticipant();
        this.detectOrganizer();
        this.loading = false;

        if (!this.joined) {
          this.initializeAuthenticatedEmployee();
        }
        this.refreshActivity(true);
      },
      (err: any) => {
        this.error = this.getError(err, 'Unable to load meeting details.');
        this.loading = false;
      }
    );
  }

  private refreshMeetingStatus(): void {
    if (!this.meeting) {
      return;
    }

    this.api.postUrlData(this.endpoints.meetingsAll, {}).subscribe(
      (res: any) => {
        const rows = this.unwrapList(res, ['meetingList', 'MeetingList']);
        const row = rows.find((item: any) =>
          Number(item.meetingId || item.MeetingId || 0) === this.meeting.meetingId
        );

        if (row) {
          this.meeting.status = row.status || row.Status || this.meeting.status;
          if (this.isMeetingEnded()) {
            this.questionModalOpen = false;
            this.questionText = '';
          }
        }
      },
      () => { }
    );
  }

  private normalizeMeeting(row: any): MeetingInfo {
    return {
      meetingId: Number(row.meetingId || row.MeetingId || 0),
      organizationID: Number(row.organizationID || row.OrganizationID || 0),
      meetingCode: row.meetingCode || row.MeetingCode || this.meetingCode,
      title: row.title || row.Title || 'Meeting',
      description: row.description || row.Description || '',
      meetingType: row.meetingType || row.MeetingType || 'General',
      createdByEmail: row.createdByEmail || row.CreatedByEmail || '',
      status: row.status || row.Status || 'Scheduled',
      scheduledStartAt: row.scheduledFrom || row.ScheduledFrom || '',
      scheduledEndAt: row.scheduledTo || row.ScheduledTo || '',
      createdByExternalUserId: row.createdByExternalUserId || row.CreatedByExternalUserId || ''
    };
  }

  private refreshActivity(showError: boolean): void {
    if (!this.meeting || !this.meeting.meetingId) {
      return;
    }

    const id = encodeURIComponent(String(this.meeting.meetingId));

    // Load attendees first so each question can be decorated with the participant
    // details returned by MeetingAttendeeSelectAllByMeetingID.
    this.api.postUrlData(this.endpoints.attendeesByMeeting + id, {}).subscribe(
      (attendeeRes: any) => {
        this.attendees = this.unwrapList(attendeeRes, [
          'meetingAttendeeList', 'MeetingAttendeeList',
          'meetingAttendees', 'MeetingAttendees',
          'attendeeList', 'AttendeeList', 'data', 'Data'
        ]);
        this.loadMeetingQuestions(id, showError);
      },
      (attendeeErr: any) => {
        // Keep question loading available even if the attendee lookup fails.
        this.attendees = [];
        if (showError) {
          this.error = this.getError(attendeeErr, 'Unable to load meeting participants.');
        }
        this.loadMeetingQuestions(id, false);
      }
    );
  }

  private loadMeetingQuestions(id: string, showError: boolean): void {
    this.api.postUrlData(this.endpoints.questionsByMeeting + id, {}).subscribe(
      (res: any) => {
        const rows = this.unwrapList(res, [
          'meetingQuestionList', 'MeetingQuestionList',
          'questionList', 'QuestionList', 'data', 'Data'
        ]);

        this.questions = rows.map(q => this.enrichQuestion(q));
        this.questions.sort((a, b) =>
          this.priorityRank(a) - this.priorityRank(b) ||
          this.createdTime(a) - this.createdTime(b)
        );

        // Answered questions are shown only in the Answered Questions panel.
        this.answers = this.questions.filter(q => this.statusOf(q) === 'answered');
        this.reconcileCurrentQuestion();
        this.connectionLabel = 'Updated just now';
      },
      (err: any) => {
        this.connectionLabel = 'Connection issue';
        if (showError) {
          this.error = this.getError(err, 'Unable to load meeting questions.');
        }
      }
    );
  }

  private enrichQuestion(question: any): any {
    const attendeeId = Number(
      question.meetingAttendeeId || question.MeetingAttendeeId ||
      question.attendeeId || question.AttendeeId || 0
    );

    const attendee = this.attendees.find(a => {
      const id = Number(
        a.meetingAttendeeId || a.MeetingAttendeeId ||
        a.meetingAttendeeID || a.MeetingAttendeeID || 0
      );
      return attendeeId > 0 && id === attendeeId;
    });

    return Object.assign({}, question, {
      _participantName:
        question.participantName || question.ParticipantName ||
        question.attendeeName || question.AttendeeName ||
        question.name || question.Name ||
        (attendee && (attendee.name || attendee.Name || attendee.fullName || attendee.FullName)) || '',
      _organizationName:
        question.organizationName || question.OrganizationName ||
        question.organization || question.Organization ||
        (attendee && (attendee.organization || attendee.Organization ||
          attendee.organizationName || attendee.OrganizationName)) || '',
      _attendeeEmail:
        question.email || question.Email ||
        (attendee && (attendee.email || attendee.Email)) || '',
      _answeredBy:
        question.answeredBy || question.AnsweredBy ||
        question.updatedByUser || question.UpdatedByUser || '',
      _attendeeId: attendeeId
    });
  }

  get pendingQuestions(): any[] {
    return this.questions.filter(q => this.statusOf(q) === 'pending');
  }
  private startMeetingIfOrganizer(): void {
    if (!this.meeting || !this.isOrganizer || this.busy) {
      return;
    }

    // Start only if the meeting is currently scheduled.
    if (String(this.meeting.status || '').toLowerCase() !== 'scheduled') {
      return;
    }

    const payload = {
      MeetingId: this.meeting.meetingId,
      OrganizationID: this.meeting.organizationID || 0,
      MeetingCode: this.meeting.meetingCode,
      Title: this.meeting.title,
      Description: this.meeting.description || '',
      MeetingType: this.meeting.meetingType || 'General',
      Status: 'Live',
      ScheduledFrom: this.meeting.scheduledStartAt || null,
      ScheduledTo: this.meeting.scheduledEndAt || null,
      CreatedByExternalUserId: this.meeting.createdByExternalUserId || '',
      CreatedByEmail: this.meeting.createdByEmail || '',
      UpdatedByUser: this.currentUserName()
    };

    this.api.postUrlData(this.endpoints.updateMeeting, payload).subscribe(
      (response: any) => {
        this.meeting.status = 'Live';
        this.notice = 'Meeting is now live.';
      },
      (err: any) => {
        this.error = this.getError(err, 'Unable to start the meeting.');
      }
    );
  }


  private reconcileCurrentQuestion(): void {

    // Find the question currently being discussed.
    const active = this.questions.find(
      q => this.statusOf(q) === 'inprogress'
    );

    // No active question means the Current Question panel must be cleared.
    if (!active) {
      this.currentQuestion = null;
      this.speakingSeconds = 0;
      return;
    }

    // Preserve the timer if the same question is still active.
    const currentId = this.currentQuestion
      ? this.questionId(this.currentQuestion)
      : 0;

    const activeId = this.questionId(active);

    const startedAt =
      currentId === activeId && this.currentQuestion
        ? this.currentQuestion._startedAt
        : Date.now();

    this.currentQuestion = Object.assign(
      {},
      this.enrichQuestion(active),
      { _startedAt: startedAt }
    );
  }


  submitQuestion(): void {
    if (!this.meeting || this.isMeetingEnded()) {
      this.error = 'Questions cannot be submitted because this meeting has ended.';
      return;
    }
    if (!this.joined || !this.participant) {
      this.error = 'Join the meeting before submitting a question.';
      return;
    }
    if (!this.questionText || !this.questionText.trim()) {
      this.error = 'Please enter your question.';
      return;
    }

    const attendeeId = Number(this.participant.meetingAttendeeUserId || this.meetingAttendeeUserId || 0);
    if (!attendeeId) {
      this.error = 'Meeting attendee registration is missing. Please rejoin the meeting.';
      return;
    }

    // Build only the fields currently supported by dbo.MeetingQuestions
    // and the MeetingQuestionInsert stored procedure.
    const payload = {
      MeetingId: Number(this.meeting.meetingId),
      MeetingAttendeeId: attendeeId,
      QuestionText: this.questionText.trim(),
      Category: null,
      Status: 'Pending',
      QueuePosition: 0,
      IsAnswered: false,
      DateAdded: new Date().toISOString(),
      DateModified: null,
      UpdatedByUser: this.participant.name || 'Meeting User'
    };

    // Diagnostics: compare this URL and payload with the successful Postman request.
    const requestUrl = this.api.baseURL + this.endpoints.submitQuestion;
    console.log('[Meeting Organizer] Question POST URL:', requestUrl);
    console.log('[Meeting Organizer] Question POST payload:', payload);

    this.busy = true;
    this.error = '';
    this.api.postUrlData(this.endpoints.submitQuestion, payload).subscribe(
      (response: any) => {
        console.log('[Meeting Organizer] Question API response:', response);

        this.questionText = '';
        this.questionModalOpen = false;
        this.questionPriority = 'Normal';
        this.busy = false;
        this.notice = 'Your question has been submitted to the organizer.';
        this.refreshActivity(true);
      },
      (err: any) => {
        console.error('[Meeting Organizer] Question API error:', err);
        console.error('[Meeting Organizer] Question API error body:', err && err.error);

        this.busy = false;
        this.error = this.getError(
          err,
          'Question submission failed. Check the request URL and payload in the browser console.'
        );
      }
    );
  }
  priorityRank(q: any): number {

    const priority = String(
      q.priority ||
      q.Priority ||
      q.questionPriority ||
      q.QuestionPriority ||
      'Normal'
    ).toLowerCase();

    switch (priority) {
      case 'critical':
      case 'urgent':
      case 'high':
        return 1;

      case 'normal':
      case 'medium':
        return 2;

      case 'low':
        return 3;

      default:
        return 2;
    }
  }

  markAnswered(): void {
    if (!this.isOrganizer || !this.currentQuestion || !this.meeting) {
      return;
    }

    const q = this.currentQuestion;
    this.changeQuestionStatus(q, 'Answered', () => {
      this.currentQuestion = null;
      this.speakingSeconds = 0;
      this.notice = 'Question marked as answered.';
      this.refreshActivity(true);
    });
  }

  skipQuestion(): void {
    if (!this.isOrganizer || !this.currentQuestion) {
      return;
    }

    const q = this.currentQuestion;

    // Skipped questions return to the approved queue, not an invalid "Waiting" status.
    this.changeQuestionStatus(q, 'Pending', () => {
      this.currentQuestion = null;
      this.speakingSeconds = 0;
      this.refreshActivity(true);
    });
  }

  private changeQuestionStatus(
    q: any,
    status: string,
    success: () => void
  ): void {
    if (!this.meeting || !q) {
      this.error = 'Meeting or question information is missing.';
      return;
    }

    const id = this.questionId(q);
    if (!id) {
      this.error = 'Question ID is missing. The question cannot be updated.';
      return;
    }

    // Send the existing question fields along with the new status. Do not
    // replace missing legacy values with 0 or empty strings.
    const attendeeValue =
      q.meetingAttendeeId !== undefined ? q.meetingAttendeeId :
        q.MeetingAttendeeId !== undefined ? q.MeetingAttendeeId :
          q._attendeeId;

    const textValue =
      q.questionText !== undefined ? q.questionText :
        q.QuestionText !== undefined ? q.QuestionText : null;

    const payload: any = {
      QuestionId: id,
      MeetingId: Number(q.meetingId || q.MeetingId || this.meeting.meetingId),
      Status: status,
      IsAnswered: status.toLowerCase() === 'answered',
      DateModified: new Date().toISOString(),
      UpdatedByUser: this.currentUserName() ||
        (this.participant && this.participant.name) || 'Meeting Organizer'
    };

    if (attendeeValue !== undefined && attendeeValue !== null && Number(attendeeValue) > 0) {
      payload.MeetingAttendeeId = Number(attendeeValue);
    }
    if (textValue !== undefined && textValue !== null) {
      payload.QuestionText = String(textValue);
    }
    const category = q.category !== undefined ? q.category : q.Category;
    if (category !== undefined) {
      payload.Category = category;
    }
    const queuePosition = q.queuePosition !== undefined ? q.queuePosition : q.QueuePosition;
    if (queuePosition !== undefined && queuePosition !== null) {
      payload.QueuePosition = Number(queuePosition);
    }
    const dateAdded = q.dateAdded !== undefined ? q.dateAdded : q.DateAdded;
    if (dateAdded) {
      payload.DateAdded = dateAdded;
    }

    console.log('[Meeting Organizer] Question status update URL:',
      this.api.baseURL + this.endpoints.updateQuestion);
    console.log('[Meeting Organizer] Question status update payload:', payload);

    this.busy = true;
    this.error = '';
    this.api.postUrlData(this.endpoints.updateQuestion, payload).subscribe(
      (response: any) => {
        console.log('[Meeting Organizer] Question status update response:', response);
        this.busy = false;
        success();
      },
      (err: any) => {
        console.error('[Meeting Organizer] Question status update failed:', err);
        this.busy = false;
        this.error = this.getError(err, 'Unable to update question status. Check the MeetingQuestionUpdate API.');
      }
    );
  }

  private setCurrent(q: any): void {
    this.currentQuestion = Object.assign({}, this.enrichQuestion(q), {
      _startedAt: Date.now()
    });
    this.speakingSeconds = 0;
  }

  get participantInitials(): string {
    const name = String((this.participant && this.participant.name) || 'Guest').trim();
    const parts = name.split(/\s+/).filter(Boolean);
    return (parts.length > 1 ? parts[0].charAt(0) + parts[parts.length - 1].charAt(0) : (parts[0] || 'G').charAt(0)).toUpperCase();
  }

  get profilePhotoUrl(): string {
    return String((this.participant && (this.participant.profilePhotoUrl || this.participant.ProfilePhotoUrl ||
      this.participant.profileImageUrl || this.participant.ProfileImageUrl || this.participant.photoUrl ||
      this.participant.PhotoUrl || this.participant.imageUrl || this.participant.ImageUrl)) || '');
  }

  openQuestionModal(): void {
    if (!this.isMeetingEnded()) {
      this.questionModalOpen = true;
    }
  }

  closeQuestionModal(): void {
    this.questionModalOpen = false;
  }

  openQuestionPreview(questionText: string): void {
    this.questionPreviewText = questionText || '';
    this.questionPreviewOpen = true;
  }

  closeQuestionPreview(): void {
    this.questionPreviewOpen = false;
    this.questionPreviewText = '';
  }

  shareMeetingByEmail(): void {
    const url = window.location.origin + '/meeting/join/' + encodeURIComponent(this.meetingCode);
    const subject = encodeURIComponent('Join meeting: ' + (this.meeting ? this.meeting.title : 'Meeting'));
    const body = encodeURIComponent('You are invited to join the meeting.\n\n' + url);
    window.location.href = 'mailto:?subject=' + subject + '&body=' + body;
    this.profileMenuOpen = false;
  }

  copyMeetingLink(): void {
    const url = window.location.origin +
      '/meeting/join/' + encodeURIComponent(this.meetingCode);
    this.copyText(url);
  }

  shareMeeting(): void {
    const url = window.location.origin +
      '/meeting/join/' + encodeURIComponent(this.meetingCode);
    const nav: any = navigator;

    if (nav.share) {
      nav.share({
        title: this.meeting ? this.meeting.title : 'Meeting',
        url: url
      }).catch(() => this.copyText(url));
    } else {
      this.copyText(url);
    }
  }

  copyText(value: string): void {
    const nav: any = navigator;

    if (nav.clipboard && nav.clipboard.writeText) {
      nav.clipboard.writeText(value).then(
        () => this.notice = 'Meeting link copied.',
        () => this.copyFallback(value)
      );
    } else {
      this.copyFallback(value);
    }
  }

  private copyFallback(value: string): void {
    const el = document.createElement('textarea');
    el.value = value;
    el.style.position = 'fixed';
    el.style.left = '-9999px';

    document.body.appendChild(el);
    el.select();

    const ok = document.execCommand('copy');
    document.body.removeChild(el);

    this.notice = ok
      ? 'Meeting link copied.'
      : 'Could not copy the meeting link.';
  }

  openEmailHistory(): void {
    this.emailHistoryVisible = true;
    this.emailHistory = [];
    this.notice = 'Email history is not enabled in the current Meeting Organizer backend.';
  }

  endMeeting(): void {
    if (!this.isOrganizer || !this.meeting || this.busy) {
      return;
    }
    if (!confirm('Are you sure you want to end this meeting?')) {
      return;
    }

    this.busy = true;
    const payload = {
      MeetingId: this.meeting.meetingId,
      OrganizationID: this.meeting.organizationID || 0,
      MeetingCode: this.meeting.meetingCode,
      Title: this.meeting.title,
      Description: this.meeting.description || '',
      MeetingType: this.meeting.meetingType || 'General',
      Status: 'Ended',
      ScheduledFrom: this.meeting.scheduledStartAt || null,
      ScheduledTo: this.meeting.scheduledEndAt || null,
      CreatedByExternalUserId: this.meeting.createdByExternalUserId || '',
      CreatedByEmail: this.meeting.createdByEmail || '',
      UpdatedByUser: this.currentUserName() || (this.participant && this.participant.name) || 'Meeting Organizer'
    };

    this.api.postUrlData(this.endpoints.updateMeeting, payload).subscribe(
      () => {
        this.meeting.status = 'Ended';
        this.busy = false;
        this.buildSummary();
        this.router.navigate(['/dashboard']);
      },
      (err: any) => {
        this.busy = false;
        this.error = this.getError(err, 'Unable to end meeting.');
      }
    );
  }

  currentUserName(): string {

    const membership = this.readStoredObject('currentMembership');
    const currentUser = this.readStoredObject('currentUser');

    const profile = Object.assign({}, currentUser, membership);

    return (
      profile.UserName ||
      profile.userName ||
      profile.FullName ||
      profile.fullName ||
      profile.Name ||
      profile.name ||
      profile.EmployeeName ||
      profile.employeeName ||
      (this.participant && this.participant.name) ||
      'Meeting Organizer'
    );
  }

  buildSummary(): void {
    const unanswered = this.questions.filter(q =>
      ['pending', 'inprogress', 'unanswered'].indexOf(this.statusOf(q)) >= 0
    );
    const answered = this.answers;

    this.summaryText =
      'MEETING SUMMARY\n' +
      (this.meeting ? this.meeting.title : '') +
      '\n\nAnswered questions: ' + answered.length +
      '\nUnanswered questions: ' + unanswered.length +
      '\n\nANSWERED\n' +
      answered.map((a, i) =>
        (i + 1) + '. ' + this.questionTextOf(a) +
        '\n   Answer/notes: ' +
        (a.answerText || a.AnswerText || a.notes || a.Notes || '—')
      ).join('\n\n') +
      '\n\nUNANSWERED\n' +
      unanswered.map((q, i) =>
        (i + 1) + '. ' + this.questionTextOf(q) +
        ' — ' + this.nameOf(q)
      ).join('\n');

    this.summaryVisible = true;
  }

  private unwrapList(res: any, keys: string[]): any[] {
    if (Array.isArray(res)) {
      return res;
    }

    for (let i = 0; i < keys.length; i++) {
      if (res && Array.isArray(res[keys[i]])) {
        return res[keys[i]];
      }
    }

    return [];
  }

  private unwrapOne(res: any, keys: string[]): any {
    if (!res) {
      return null;
    }

    for (let i = 0; i < keys.length; i++) {
      if (res[keys[i]]) {
        return Array.isArray(res[keys[i]])
          ? res[keys[i]][0]
          : res[keys[i]];
      }
    }

    if (Array.isArray(res)) {
      return res[0] || null;
    }

    return res.meetingId || res.MeetingId ? res : null;
  }

  questionId(q: any): number {
    return Number(
      q.questionId || q.QuestionId ||
      q.meetingQuestionID || q.MeetingQuestionID ||
      q.questionID || q.QuestionID || 0
    );
  }

  questionTextOf(q: any): string {
    return q.questionText || q.QuestionText || q.text || q.Text || '';
  }

  nameOf(q: any): string {
    return q._participantName || q.participantName || q.ParticipantName ||
      q.name || q.Name || 'Participant details unavailable';
  }

  organizationOf(q: any): string {
    return q._organizationName || q.organizationName || q.OrganizationName ||
      q.organization || q.Organization || '';
  }

  answeredByOf(q: any): string {
    return q._answeredBy || q.answeredBy || q.AnsweredBy ||
      q.updatedByUser || q.UpdatedByUser || 'Organizer';
  }

  questionNumberOf(q: any): number {
    return Number(q.questionNumber || q.QuestionNumber || this.questionId(q) || 0);
  }

  statusOf(q: any): string {
    return String(q.status || q.Status || '').toLowerCase();
  }

  createdTime(q: any): number {
    return new Date(
      q.dateAdded || q.DateAdded ||
      q.submittedAt || q.SubmittedAt ||
      q.createdAt || q.CreatedAt || 0
    ).getTime() || 0;
  }

  isMeetingEnded(): boolean {
    return !!this.meeting &&
      String(this.meeting.status).toLowerCase() === 'ended';
  }

  formatElapsed(): string {
    const m = Math.floor(this.speakingSeconds / 60);
    const s = this.speakingSeconds % 60;

    return ('0' + m).slice(-2) + ':' + ('0' + s).slice(-2);
  }

  private getError(err: any, fallback: string): string {
    if (!err) {
      return fallback;
    }

    const body = err.error;

    if (typeof body === 'string' && body.trim()) {
      return body;
    }

    if (body && typeof body === 'object') {
      if (body.message) {
        return String(body.message);
      }
      if (body.title) {
        return String(body.title);
      }
      if (body.Message) {
        return String(body.Message);
      }
      try {
        return JSON.stringify(body);
      } catch (e) {
        return fallback;
      }
    }

    return err.message ? String(err.message) : fallback;
  }
}
