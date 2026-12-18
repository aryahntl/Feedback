import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Api } from '../services/api';
import { AuthService } from '../services/auth.service';
import { Subscription, interval } from 'rxjs';

interface MeetingInfo {
  meetingId: number;
  meetingCode: string;
  title: string;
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
    meetingByCode: 'MeetingsSelectAllByQuery',
    questionsByMeeting: 'MeetingQuestionsSelectAllByQuery?Query=',
    answersByMeeting: 'MeetingQuestionAnswersSelectAllByQuery?Query=',
    submitQuestion: 'MeetingQuestionInsert',
    updateQuestion: 'MeetingQuestionUpdate',
    insertAnswer: 'MeetingQuestionAnswerInsert',
    endMeeting: 'MeetingUpdateStatus',
    emailHistory: 'MeetingEmailLogSelectAllByMeetingID',
    customerLookup: 'MeetingCustomerLookupByEmailAndPhone'
  };

  meetingAttendeeUserId: number = 0;
  meetingCode = '';
  meeting: MeetingInfo | null = null;
  isOrganizer = false;
  joined = false;
  participantType: 'customer' | 'employee' = 'customer';
  participantEmail = '';
  participantPhone = '';
  employeeUsername = '';
  employeePassword = '';
  participant: any = null;
  participantLoading = false;
  participantError = '';
  participantFound = false;
  roleLoaded = false;
  loading = true;
  busy = false;
  error = '';
  notice = '';
  connectionLabel = 'Connecting';

  questionText = '';
  questionPriority = 'Normal';
  answerNote = '';

  questions: any[] = [];
  answers: any[] = [];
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
    private api: Api,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.meetingCode = this.route.snapshot.paramMap.get('meetingCode') || '';
    this.restoreJoinedParticipant();
    this.detectOrganizer();
    this.loadMeeting();

    // // Polling fallback until a SignalR meeting hub is configured.
    // this.refreshSubscription = interval(3000).subscribe(() => {
    //   if (this.meeting && !this.isMeetingEnded()) {
    //     this.refreshActivity(false);
    //   }
    // });

    // this.timerSubscription = interval(1000).subscribe(() => {
    //   if (this.currentQuestion && this.currentQuestion._startedAt) {
    //     this.speakingSeconds = Math.max(
    //       0,
    //       Math.floor((Date.now() - this.currentQuestion._startedAt) / 1000)
    //     );
    //   }
    // });
  }

  ngOnDestroy(): void {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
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



  registerMeetingAttendee(participant: any): void {
    if (!this.meeting || !participant) {
      this.error = 'Meeting or participant information is missing.';
      return;
    }

    const externalUserId = String(
      participant.externalUserId ||
      participant.ExternalUserId ||
      ''
    ).trim();

    if (!externalUserId) {
      this.error = 'CAPS ExternalUserId is missing from the participant profile.';
      return;
    }

    const now = new Date().toISOString();
    const sqlDefaultDate = '1753-01-01T00:00:00';

    const payload = {
      MeetingId: this.meeting.meetingId,
      ParticipantType: 'Registered',
      ExternalUserId: externalUserId,
      Name: participant.name || 'Unknown Participant',
      Email: participant.email || null,
      Organization: participant.organizationName || null,
      Role: 'Attendee',

      JoinedAt: now,
      LastSeenAt: sqlDefaultDate,
      LeftAt: sqlDefaultDate,

      SessionTokenHash: null,
      SessionTokenExpiresAt: sqlDefaultDate,

      CreatedAt: now
    };

    this.busy = true;
    this.error = '';

    this.api.postUrlData('MeetingAttendeesInsert', payload).subscribe(

      (response: any) => {

        console.log('MeetingAttendeeInsert response:', response);

        // Support different API response formats.
        const attendeeUserId = Number(
          typeof response === 'number' || typeof response === 'string'
            ? response
            : response && (
              response.MeetingAttendeeID ||
              response.MeetingAttendeeId ||
              response.AttendeeID ||
              response.AttendeeId ||
              response.UserId ||
              response.userId ||
              response.Result ||
              response.result ||
              response.Data ||
              response.data
            )
        );

        if (!attendeeUserId || attendeeUserId <= 0) {
          this.busy = false;
          this.error =
            'Attendee registration response did not contain a valid ID. Check console.';
          return;
        }

        this.meetingAttendeeUserId = attendeeUserId;
        this.participant.meetingAttendeeUserId = attendeeUserId;

        this.joined = true;
        this.participantFound = true;

        sessionStorage.setItem(
          this.participantStorageKey(),
          JSON.stringify(this.participant)
        );

        this.participantError = '';
        this.busy = false;
        this.notice = 'You have joined the meeting successfully.';

        this.refreshActivity(true);
      }
      ,

      (err: any) => {

        this.busy = false;

        console.error('Meeting attendee registration failed:', {
          status: err.status,
          statusText: err.statusText,
          message: err.message,
          error: err.error,
          url: err.url
        });

        let serverMessage = '';

        if (typeof err.error === 'string') {
          serverMessage = err.error;
        } else if (err.error) {
          serverMessage =
            err.error.message ||
            err.error.Message ||
            err.error.title ||
            JSON.stringify(err.error);
        }

        this.error = serverMessage ||
          'Attendee registration failed. Server returned HTTP ' + err.status + '.';

      }

    );
  }



  lookupCustomer(): void {
    this.participantError = '';

    const email = (this.participantEmail || '').trim();
    const phone = (this.participantPhone || '').trim();

    if (!email || !phone) {
      this.participantError =
        'Enter both registered email and phone number.';
      return;
    }

    this.participantLoading = true;

    this.api.postUrlData(this.endpoints.customerLookup, {
      MeetingCode: this.meetingCode,
      Email: email,
      PhoneNumber: phone
    }).subscribe(
      (res: any) => {
        const customer = this.unwrapOne(res, [
          'customer',
          'Customer',
          'customerDetails',
          'CustomerDetails',
          'customerList',
          'CustomerList'
        ]);

        this.participantLoading = false;

        if (!customer) {
          this.participantFound = false;
          this.participant = null;

          this.participantError =
            'No customer was found with this email and phone number.';
          return;
        }

        const customerId =
          customer.customerID ||
          customer.CustomerID ||
          customer.customerId ||
          customer.CustomerId;

        const externalUserId =
          customer.externalUserId ||
          customer.ExternalUserId ||
          (customerId !== undefined && customerId !== null
            ? String(customerId)
            : '');

        if (!externalUserId) {
          this.participantFound = false;
          this.participant = null;
          this.participantError =
            'Customer CAPS external identity was not returned.';
          return;
        }

        this.participant = {
          participantType: 'Customer',
          participantId: customerId || 0,
          userId: customerId || 0,
          externalUserId: String(externalUserId),

          meetingAttendeeUserId: 0,

          name: customer.name || customer.Name || '',
          email: customer.email || customer.Email || email,
          phoneNumber:
            customer.phoneNumber ||
            customer.PhoneNumber ||
            phone,

          organizationID:
            customer.organizationID ||
            customer.OrganizationID ||
            0,

          organizationName:
            customer.organizationName ||
            customer.OrganizationName ||
            '',

          canAnswerQuestions: false
        };

        this.participantFound = true;
      },
      (err: any) => {
        this.participantLoading = false;

        this.participantError = this.getError(
          err,
          'Customer lookup failed. The customer lookup API may not be configured.'
        );
      }
    );
  }



  loginEmployee(): void {
    this.participantError = '';

    if (!this.employeeUsername.trim() || !this.employeePassword) {
      this.participantError =
        'Enter your CAPS username and password.';
      return;
    }

    this.participantLoading = true;

    this.authService.login(
      this.employeeUsername.trim(),
      this.employeePassword
    ).subscribe(
      (res: any) => {
        this.participantLoading = false;

        const token = res && (
          res.token ||
          res.Token ||
          res.access_token
        );

        if (token) {
          sessionStorage.setItem('capsToken', token);
        }

        const memberships = res && (
          res.memberships ||
          res.Memberships ||
          res.membershipList ||
          res.MembershipList
        );

        const membership = Array.isArray(memberships)
          ? memberships[0]
          : (res && (
            res.currentMembership ||
            res.CurrentMembership ||
            res.membership ||
            res.Membership
          ));

        if (membership) {
          sessionStorage.setItem(
            'currentMembership',
            JSON.stringify(membership)
          );

          this.detectOrganizer();
        }

        const profile = membership ||
          (res && (res.user || res.User)) ||
          res || {};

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

          userId:
            profile.EmployeeID ||
            profile.employeeID ||
            profile.UserInfoID ||
            profile.userInfoID ||
            profile.UserID ||
            profile.userID ||
            0,

          externalUserId: externalUserId,

          meetingAttendeeUserId: 0,

          name:
            profile.UserName ||
            profile.userName ||
            profile.FullName ||
            profile.fullName ||
            profile.Name ||
            profile.name ||
            '',

          email:
            profile.EmailID ||
            profile.emailID ||
            profile.Email ||
            profile.email ||
            this.employeeUsername,

          phoneNumber:
            profile.PhoneNumber ||
            profile.phoneNumber ||
            '',

          organizationID:
            profile.OrganizationID ||
            profile.organizationID ||
            0,

          organizationName:
            profile.OrganizationName ||
            profile.organizationName ||
            '',

          canAnswerQuestions:
            profile.CanAnswerQuestions === true ||
            profile.canAnswerQuestions === true
        };

        if (!this.participant.externalUserId) {
          this.participantError =
            'CAPS login succeeded, but the external user identity was not returned.';
          this.participant = null;
          return;
        }

        if (!this.participant.name && !this.participant.email) {
          this.participantError =
            'CAPS login succeeded but the employee profile was not returned.';
          this.participant = null;
          return;
        }

        this.participantFound = true;
      },
      (err: any) => {
        this.participantLoading = false;

        this.participantError = this.getError(
          err,
          'CAPS employee login failed. Check your credentials.'
        );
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
    sessionStorage.removeItem(this.participantStorageKey());

    this.participant = null;
    this.meetingAttendeeUserId = 0;

    this.participantFound = false;
    this.joined = false;

    this.participantEmail = '';
    this.participantPhone = '';

    this.employeeUsername = '';
    this.employeePassword = '';

    this.questionText = '';
    this.participantError = '';
    this.error = '';
    this.notice = '';
  }


  canAnswerQuestions(): boolean {
    return this.isOrganizer ||
      !!(this.participant && this.participant.canAnswerQuestions === true);
  }

  answerQuestionFromQueue(question: any): void {
    if (!this.canAnswerQuestions() || this.currentQuestion || !question) {
      return;
    }

    this.changeQuestionStatus(question, 'Speaking', () => {
      this.setCurrent(question);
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

    // The SP concatenates @Query into SQL, and the code comes from the public URL, so allow only safe characters.
    if (!/^[A-Za-z0-9_-]+$/.test(this.meetingCode)) {
      this.error = 'Invalid meeting code.';
      this.loading = false;
      return;
    }

    this.api.postUrlData(
      this.endpoints.meetingByCode +
      '?Query=' + encodeURIComponent("MeetingCode = '" + this.meetingCode + "'") +
      '&OrderByColumns=',
      {}
    ).subscribe((res: any) => {
      const row = this.unwrapOne(res, [
        'meeting', 'Meeting', 'meetingDetails', 'MeetingDetails',
        'meetingList', 'MeetingList'
      ]);

      if (!row) {
        this.error = 'Meeting was not found or the meeting lookup API is not configured.';
        this.loading = false;
        return;
      }

      this.meeting = this.normalizeMeeting(row);
      this.detectOrganizer();
      this.restoreJoinedParticipant();
      this.loading = false;
      this.refreshActivity(true);
    }, (err: any) => {
      this.error = this.getError(
        err,
        'Unable to load meeting. Confirm the MeetingCode lookup API.'
      );
      this.loading = false;
    });
  }

  private normalizeMeeting(row: any): MeetingInfo {
    return {
      meetingId: Number(row.meetingId || row.MeetingId || 0),
      meetingCode: row.meetingCode || row.MeetingCode || this.meetingCode,
      title: row.title || row.Title || 'Meeting',
      status: row.status || row.Status || 'Scheduled',
      scheduledStartAt: row.scheduledStartAt || row.ScheduledStartAt,
      scheduledEndAt: row.scheduledEndAt || row.ScheduledEndAt,
      allowGuestAccess: !!(
        row.allowGuestAccess !== undefined
          ? row.allowGuestAccess
          : row.AllowGuestAccess
      ),
      allowQuestions: !!(
        row.allowQuestions !== undefined
          ? row.allowQuestions
          : row.AllowQuestions
      ),
      requireModeration: !!(
        row.requireModeration !== undefined
          ? row.requireModeration
          : row.RequireModeration
      ),
      createdByExternalUserId:
        row.createdByExternalUserId || row.CreatedByExternalUserId || ''
    };
  }

  private refreshActivity(showError: boolean): void {
    if (!this.meeting || !this.meeting.meetingId) {
      return;
    }

    const id = encodeURIComponent(String(this.meeting.meetingId));

    this.api.postUrlData(
      this.endpoints.questionsByMeeting + 'meetingId=' + id + '& meetingId',
      {}
    ).subscribe((res: any) => {
      this.questions = this.unwrapList(res, [
        'meetingQuestionList', 'MeetingQuestionList'
      ]);
      this.reconcileCurrentQuestion();
      this.connectionLabel = 'Updated just now';
    }, (err: any) => {
      this.connectionLabel = 'Connection issue';
      if (showError) {
        this.error = this.getError(err, 'Unable to load questions.');
      }
    });

    this.api.postUrlData(
      this.endpoints.answersByMeeting + 'meetingId=' + id + '& meetingId',
      {}
    ).subscribe((res: any) => {
      this.answers = this.unwrapList(res, [
        'meetingQuestionAnswerList', 'MeetingQuestionAnswerList'
      ]);
    }, (err: any) => {
      if (showError) {
        this.error = this.getError(err, 'Unable to load answers.');
      }
    });
  }

  private reconcileCurrentQuestion(): void {
    if (!this.currentQuestion) {
      const active = this.questions.filter(
        q => this.statusOf(q) === 'speaking'
      )[0];

      if (active) {
        this.setCurrent(active);
      }
      return;
    }

    const id = this.questionId(this.currentQuestion);
    const latest = this.questions.filter(
      q => this.questionId(q) === id
    )[0];

    if (latest) {
      this.currentQuestion = Object.assign({}, latest, {
        _startedAt: this.currentQuestion._startedAt
      });
    } else {
      this.currentQuestion = null;
    }
  }

  submitQuestion(): void {
    if (!this.meeting || !this.meeting.allowQuestions) {
      this.error = 'Questions are disabled for this meeting.';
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

    if (
      this.participant.participantType === 'Customer' &&
      this.meeting.allowGuestAccess === false
    ) {
      this.error = 'Guest access is disabled for this meeting.';
      return;
    }

    const attendeeUserId = Number(
      this.participant.meetingAttendeeUserId || 0
    );

    if (!attendeeUserId || attendeeUserId <= 0) {
      this.error =
        'Meeting attendee registration is missing. Please join the meeting again.';
      return;
    }

    this.busy = true;
    this.error = '';

    const payload = {
      MeetingId: this.meeting.meetingId,
      UserId: attendeeUserId,
      AgendaId: null,
      QuestionText: this.questionText.trim(),
      Category: null,
      Priority: this.questionPriority || 'Normal',
      Status: this.meeting.requireModeration
        ? 'Pending'
        : 'Approved',
      IsAnonymous: false,
      QueuePosition: null,
      SubmittedAt: new Date().toISOString(),
      WithdrawalTokenHash: null
    };

    this.api.postUrlData(
      this.endpoints.submitQuestion,
      payload
    ).subscribe(
      () => {
        this.questionText = '';
        this.questionPriority = 'Normal';

        this.notice = 'Your question has been submitted.';
        this.busy = false;

        this.refreshActivity(true);
      },
      (err: any) => {
        this.busy = false;

        this.error = this.getError(
          err,
          'Question submission failed. Confirm the insert API and request model.'
        );
      }
    );
  }


  pickNext(): void {
    if (!this.isOrganizer || this.currentQuestion) {
      return;
    }

    // Approved is the database status for questions waiting in the queue.
    const next = this.questions
      .filter(q => this.statusOf(q) === 'approved')
      .sort((a, b) => this.createdTime(a) - this.createdTime(b))[0];

    if (!next) {
      this.notice = 'There are no approved questions waiting in the queue.';
      return;
    }

    this.changeQuestionStatus(next, 'Speaking', () => {
      this.setCurrent(next);
    });
  }

  markAnswered(): void {
    if (!this.isOrganizer || !this.currentQuestion || !this.meeting) {
      return;
    }

    const q = this.currentQuestion;
    const elapsed = this.speakingSeconds;

    const payload = {
      MeetingId: this.meeting.meetingId,
      QuestionId: this.questionId(q),
      AnswerText: this.answerNote.trim(),
      Notes: this.answerNote.trim(),
      DurationSeconds: elapsed
    };

    this.busy = true;

    this.api.postUrlData(this.endpoints.insertAnswer, payload).subscribe(
      () => this.changeQuestionStatus(q, 'Answered', () => {
        this.currentQuestion = null;
        this.answerNote = '';
        this.speakingSeconds = 0;
        this.busy = false;
        this.notice = 'Question marked as answered.';
        this.refreshActivity(true);
      }),
      (err: any) => {
        this.busy = false;
        this.error = this.getError(err, 'Unable to save answer. Confirm the answer API.');
      }
    );
  }

  skipQuestion(): void {
    if (!this.isOrganizer || !this.currentQuestion) {
      return;
    }

    const q = this.currentQuestion;

    // Skipped questions return to the approved queue, not an invalid "Waiting" status.
    this.changeQuestionStatus(q, 'Approved', () => {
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
    if (!this.meeting) {
      return;
    }

    this.busy = true;

    // MeetingQuestionUpdate API model uses QuestionId and MeetingId.
    const payload = {
      QuestionId: this.questionId(q),
      MeetingId: this.meeting.meetingId,
      Status: status
    };

    this.api.postUrlData(this.endpoints.updateQuestion, payload).subscribe(
      () => {
        this.busy = false;
        success();
      },
      (err: any) => {
        this.busy = false;
        this.error = this.getError(
          err,
          'Unable to update question status. Confirm the update API.'
        );
      }
    );
  }

  private setCurrent(q: any): void {
    this.currentQuestion = Object.assign({}, q, {
      _startedAt: Date.now()
    });
    this.speakingSeconds = 0;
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
    if (!this.meeting) {
      return;
    }

    this.emailHistoryVisible = true;

    this.api.postUrlData(
      this.endpoints.emailHistory +
      '?meetingId=' + encodeURIComponent(String(this.meeting.meetingId)),
      {}
    ).subscribe(
      (res: any) => {
        this.emailHistory = this.unwrapList(res, [
          'meetingEmailLogList', 'MeetingEmailLogList',
          'emailHistory', 'EmailHistory'
        ]);
      },
      (err: any) => {
        this.error = this.getError(
          err,
          'Email history API is not available yet.'
        );
      }
    );
  }

  endMeeting(): void {
    if (
      !this.isOrganizer ||
      !this.meeting ||
      !confirm('End this meeting and prepare its summary?')
    ) {
      return;
    }

    this.busy = true;

    this.api.postUrlData(this.endpoints.endMeeting, {
      MeetingId: this.meeting.meetingId,
      Status: 'Ended'
    }).subscribe(
      () => {
        this.meeting.status = 'Ended';
        this.busy = false;
        this.buildSummary();
      },
      (err: any) => {
        this.busy = false;
        this.error = this.getError(
          err,
          'Unable to end meeting. Confirm the meeting status API.'
        );
      }
    );
  }

  buildSummary(): void {
    const unanswered = this.questions.filter(q =>
      ['approved', 'pending', 'speaking', 'unanswered'].indexOf(this.statusOf(q)) >= 0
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
    return q.name || q.Name || q.participantName || q.ParticipantName || '';
  }

  organizationOf(q: any): string {
    return q.organizationName || q.OrganizationName ||
      q.organization || q.Organization || '';
  }

  statusOf(q: any): string {
    return String(q.status || q.Status || '').toLowerCase();
  }

  createdTime(q: any): number {
    return new Date(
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
    return err && err.error &&
      (err.error.message || err.error.title || err.error)
      ? (err.error.message || err.error.title || err.error)
      : fallback;
  }
}
