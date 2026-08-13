import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { WindowComponent } from 'smart-webcomponents-angular/window';

import { Api } from '../services/api';
import {
  GlobalSelectedOrg,
  OrganizationService
} from '../services/organization.service';


// ============================================================
// INTERFACES
// ============================================================

interface Employee {
  EmployeeID: number;
  FullName: string;
  UserRoleID?: number;
  IsSupportAgent?: boolean;
  IsActive?: boolean;
}

interface UserRole {
  UserRoleID: number;
  Name: string;
}

interface WeeklyPendingReport {
  EmployeeID: number;
  EmployeeName: string;
  Subject: string;
  FromStatus: string;

  TicketID: number;

  TicketCreatedDate: any;

  // Filled from TicketResponse API
  LastWorkingDate: any;

  // Filled from Ticket API
  TicketStatus: string;

  // Filled only when ticket is closed
  ClosedDate: any;

  // Calculated value
  DelayedDays: number;
}


// ============================================================
// TICKET DETAIL RESULT
// ============================================================

interface TicketDetailResult {
  ticketID: number;
  ticketStatus: string;
  lastWorkingDate: any;
  closedDate: any;
}


// ============================================================
// COMPONENT
// ============================================================

@Component({
  selector: 'app-custom-weekly-pending-report',
  templateUrl: './custom-weekly-pending-report.component.html',
  styleUrls: ['./custom-weekly-pending-report.component.css']
})
export class CustomWeeklyPendingReportComponent
  implements OnInit, OnDestroy {

  @ViewChild(
    'ticketResponseWindow',
    { read: WindowComponent, static: false }
  )
  ticketResponseWindow!: WindowComponent;

  selectedTicketArray: any[] = [];

  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'desc';
  // ============================================================
  // REPORT STATE
  // ============================================================

  hasLoaded: boolean = false;

  isLoading: boolean = false;

  weekilyPendigReportData: WeeklyPendingReport[] = [];

  fromDate: string = '';

  toDate: string = '';

  dateRangeError: string = '';

  errorMsg: string = '';


  // ============================================================
  // ORGANIZATION
  // ============================================================

  globalOrg: GlobalSelectedOrg = null;

  private organizationSubscription: Subscription;


  // ============================================================
  // USER ROLE
  // ============================================================

  selectedUserRoleID: number = -1;

  UserRoleNameList: UserRole[] = [];


  // ============================================================
  // EMPLOYEE
  // ============================================================

  EmployeeNameList: Employee[] = [];

  FilteredEmployeeList: Employee[] = [];

  selectedEmployeeID: number = -1;

  isEmployeeDropdownOpen: boolean = false;

  employeeSearchText: string = '';

  filteredEmployeeOptions: Employee[] = [];


  // ============================================================
  // LOGGED-IN USER
  // ============================================================

  loggedInUser: string = '';

  loggedInEmployeeID: number = null;


  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor(
    private api: Api,
    private OrgService: OrganizationService,
    private router: Router
  ) {
  }


  // ============================================================
  // INITIALIZATION
  // ============================================================

  ngOnInit(): void {

    // ----------------------------------------------------------
    // DEFAULT DATE RANGE
    //
    // From = 14 days before today
    // To   = today
    // ----------------------------------------------------------

    const today = new Date();

    const fourteenDaysAgo = new Date(today);

    fourteenDaysAgo.setDate(
      today.getDate() - 14
    );

    this.fromDate =
      this.toDateInputFormat(fourteenDaysAgo);

    this.toDate =
      this.toDateInputFormat(today);


    // ----------------------------------------------------------
    // LOGGED-IN USER
    // ----------------------------------------------------------

    this.loadLoggedInUser();

    this.UserRoleData();


    // ----------------------------------------------------------
    // ORGANIZATION SUBSCRIPTION
    //
    // OrganizationService already initializes its
    // GlobalSelectedOrg from localStorage.
    // ----------------------------------------------------------

    this.organizationSubscription =
      this.OrgService.currentOrg.subscribe(
        (organization: GlobalSelectedOrg) => {

          this.globalOrg = organization;

          // ----------------------------------------------------
          // Load roles whenever organization is available.
          // ----------------------------------------------------

          if (
            this.globalOrg &&
            this.globalOrg.organizationID
          ) {

            this.UserRoleData();

          } else {

            this.UserRoleNameList = [];

            this.EmployeeNameList = [];

            this.FilteredEmployeeList = [];

            this.filteredEmployeeOptions = [];

          }

        }
      );
  }


  // ============================================================
  // DESTROY
  // ============================================================

  ngOnDestroy(): void {

    if (this.organizationSubscription) {
      this.organizationSubscription.unsubscribe();
    }

  }


  // ============================================================
  // LOGGED-IN USER
  // ============================================================
  private loadLoggedInUser(): void {

    try {

      this.loggedInUser =
        localStorage.getItem('LoggedInUser') || '';

      const employeeID =
        localStorage.getItem('EmployeeID');

      this.loggedInEmployeeID =
        employeeID ? Number(employeeID) : null;

    } catch (error) {

      console.error(
        'Unable to read logged-in user information:',
        error
      );

    }

  }


  // ============================================================
  // DATE INPUT FORMAT
  // ============================================================

  private toDateInputFormat(date: Date): string {

    const yyyy =
      date.getFullYear();

    const mm =
      String(
        date.getMonth() + 1
      ).padStart(2, '0');

    const dd =
      String(
        date.getDate()
      ).padStart(2, '0');

    return `${yyyy}-${mm}-${dd}`;
  }


  // ============================================================
  // NEXT DATE
  //
  // Example:
  //
  // ToDate = 2026-08-13
  //
  // NextDate = 2026-08-14
  //
  // Query:
  //
  // DateAdded >= '2026-08-01'
  // AND
  // DateAdded < '2026-08-14'
  //
  // This includes the COMPLETE To Date.
  // ============================================================

  private getNextDate(dateString: string): string {

    const date =
      new Date(
        dateString + 'T00:00:00'
      );

    date.setDate(
      date.getDate() + 1
    );

    return this.toDateInputFormat(date);
  }


  // ============================================================
  // ORGANIZATION ID
  //

  private getOrganizationID(): number | null {
    return 4022; // LOCAL TESTING
  }

  // private getOrganizationID(): number | null {

  //   if (
  //     !this.globalOrg ||
  //     !this.globalOrg.organizationID
  //   ) {

  //     return null;

  //   }

  //   const organizationID =
  //     Number(this.globalOrg.organizationID);

  //   if (
  //     !organizationID ||
  //     organizationID <= 0
  //   ) {

  //     return null;

  //   }

  //   return organizationID;
  // }


  // ============================================================
  // USER ROLE API
  // ============================================================

  UserRoleData(): void {

    const organizationID =
      this.getOrganizationID();


    // ----------------------------------------------------------
    // Organization is not available
    // ----------------------------------------------------------

    if (!organizationID) {

      this.UserRoleNameList = [];
      this.EmployeeNameList = [];
      this.filteredEmployeeOptions = [];

      this.errorMsg =
        'Organization is not selected.';

      return;
    }


    // ----------------------------------------------------------
    // Clear previous error
    // ----------------------------------------------------------

    this.errorMsg = '';


    // ----------------------------------------------------------
    // IMPORTANT:
    //
    // Temporary development:
    // OrganizationID = 4022
    //
    // Production:
    // OrganizationID comes from OrganizationService/localStorage.
    // ----------------------------------------------------------

    const queryOrganizationID =
      organizationID;


    this.api.postUrlData(
      'UserRoleSelectAllByOrganizationID?OrganizationID=' +
      queryOrganizationID,
      null
    ).subscribe(

      (data: any) => {

        this.UserRoleNameList =
          data &&
            data.UserRoleList
            ? data.UserRoleList
            : [];


        // ------------------------------------------------------
        // After roles are loaded, load support agents.
        //
        // This avoids duplicate API calls.
        // ------------------------------------------------------

        this.loadAllSupportAgents(
          this.selectedUserRoleID
        );

      },

      (error) => {

        console.error(
          'Failed to load user roles:',
          error
        );

        this.UserRoleNameList = [];
        this.EmployeeNameList = [];
        this.filteredEmployeeOptions = [];

        this.errorMsg =
          'Failed to load user roles. Please try again.';

      }
    );
  }



  // ============================================================
  // LOAD SUPPORT AGENTS
  // ============================================================

  loadAllSupportAgents(
    selectedUserRoleID: number
  ): void {

    const organizationID =
      this.getOrganizationID();


    // ----------------------------------------------------------
    // Organization validation
    // ----------------------------------------------------------

    if (!organizationID) {

      this.EmployeeNameList = [];
      this.filteredEmployeeOptions = [];

      return;
    }


    // ----------------------------------------------------------
    // Build employee query
    //
    // Production:
    // OrganizationID comes from selected organization.
    // ----------------------------------------------------------

    let query =
      `OrganizationID=${organizationID}` +
      ` and IsSupportAgent=1` +
      ` and IsActive=1`;


    // ----------------------------------------------------------
    // Role filter
    // ----------------------------------------------------------

    if (
      selectedUserRoleID !== -1 &&
      selectedUserRoleID !== null &&
      selectedUserRoleID !== undefined
    ) {

      query +=
        ` and UserRoleID=${selectedUserRoleID}`;

    }


    // ----------------------------------------------------------
    // Encode query before putting it into URL
    // ----------------------------------------------------------

    const encodedQuery =
      encodeURIComponent(query);


    this.api.postUrlData(
      `EmployeeSelectAllByQuery?Query=${encodedQuery}` +
      `&OrderByColumns=FullName`,
      null
    ).subscribe(

      (data: any) => {

        const employees: Employee[] =
          data && data.EmployeeList
            ? data.EmployeeList
            : [];


        // ------------------------------------------------------
        // Sort employees by name
        // ------------------------------------------------------

        this.EmployeeNameList =
          employees.sort(
            (a: Employee, b: Employee) =>
              (a.FullName || '').localeCompare(
                b.FullName || ''
              )
          );


        this.FilteredEmployeeList =
          [...this.EmployeeNameList];


        // ------------------------------------------------------
        // Reset employee search dropdown
        // ------------------------------------------------------

        this.filteredEmployeeOptions =
          [...this.EmployeeNameList];

        this.employeeSearchText = '';

        this.selectedEmployeeID = -1;

      },

      (error) => {

        console.error(
          'Failed to load support agents:',
          error
        );

        this.EmployeeNameList = [];
        this.FilteredEmployeeList = [];
        this.filteredEmployeeOptions = [];

      }
    );
  }



  // ============================================================
  // EMPLOYEE DROPDOWN
  // ============================================================

  openEmployeeDropdown(): void {

    this.isEmployeeDropdownOpen = true;

    this.filteredEmployeeOptions =
      [...this.EmployeeNameList];

  }


  closeEmployeeDropdown(): void {

    this.isEmployeeDropdownOpen = false;

  }


  // ============================================================
  // EMPLOYEE SEARCH
  // ============================================================

  onEmployeeSearchInput(
    term: string
  ): void {

    this.employeeSearchText =
      term || '';

    const searchTerm =
      this.employeeSearchText
        .trim()
        .toLowerCase();


    if (!searchTerm) {

      this.filteredEmployeeOptions =
        [...this.EmployeeNameList];

      return;
    }


    this.filteredEmployeeOptions =
      this.EmployeeNameList.filter(
        (employee: Employee) =>
          (employee.FullName || '')
            .toLowerCase()
            .includes(searchTerm)
      );

  }


  // ============================================================
  // SELECT EMPLOYEE
  // ============================================================

  selectEmployee(
    employeeID: number
  ): void {

    this.selectedEmployeeID =
      Number(employeeID);

    this.isEmployeeDropdownOpen =
      false;

    this.employeeSearchText = '';

  }


  // ============================================================
  // EMPLOYEE DROPDOWN LABEL
  // ============================================================

  getEmployeeDropdownLabel(): string {

    if (this.isEmployeeDropdownOpen) {

      return this.employeeSearchText;

    }


    if (this.selectedEmployeeID === -1) {

      return 'All Employees';

    }


    const employee =
      this.EmployeeNameList.find(
        (item: Employee) =>
          Number(item.EmployeeID) ===
          Number(this.selectedEmployeeID)
      );


    return employee
      ? employee.FullName
      : 'All Employees';
  }

  // ============================================================
  // LOAD WEEKLY PENDING REPORT
  // ============================================================

  FillWeekplyPendingReportTable(): void {

    // ----------------------------------------------------------
    // RESET STATE
    // ----------------------------------------------------------

    this.dateRangeError = '';

    this.errorMsg = '';

    this.hasLoaded = false;

    this.isLoading = false;

    this.weekilyPendigReportData = [];


    // ----------------------------------------------------------
    // ORGANIZATION
    // ----------------------------------------------------------

    const organizationID =
      this.getOrganizationID();


    if (!organizationID) {

      this.errorMsg =
        'Organization is not selected.';

      return;

    }


    // ----------------------------------------------------------
    // DATE VALIDATION
    // ----------------------------------------------------------

    if (
      !this.fromDate ||
      !this.toDate
    ) {

      this.dateRangeError =
        'Please select both From and To dates.';

      return;

    }


    const fromDate =
      new Date(
        this.fromDate + 'T00:00:00'
      );

    const toDate =
      new Date(
        this.toDate + 'T00:00:00'
      );


    if (fromDate > toDate) {

      this.dateRangeError =
        'From date cannot be after To date.';

      return;

    }


    // ----------------------------------------------------------
    // START LOADING
    // ----------------------------------------------------------

    this.isLoading = true;

    this.hasLoaded = false;


    // ==========================================================
    // NEXT DATE
    // ==========================================================

    const nextDate =
      this.getNextDate(this.toDate);


    // ==========================================================
    // BASE QUERY
    // ==========================================================

    let query =
      `OrganizationID=${organizationID}` +
      ` and DateAdded >= '${this.fromDate}'` +
      ` and DateAdded < '${nextDate}'`;


    // ==========================================================
    // EMPLOYEE FILTER
    // ==========================================================

    if (
      this.selectedEmployeeID !== -1
    ) {

      // --------------------------------------------------------
      // SPECIFIC EMPLOYEE
      // --------------------------------------------------------

      query +=
        ` AND EmployeeID=${this.selectedEmployeeID}`;

    } else {

      // --------------------------------------------------------
      // ALL EMPLOYEES
      //
      // Use only the loaded active support agents.
      // --------------------------------------------------------

      const employeeIDs =
        this.EmployeeNameList
          .map(
            (employee: Employee) =>
              Number(employee.EmployeeID)
          )
          .filter(
            (id: number) =>
              id > 0
          );


      // --------------------------------------------------------
      // NEVER CREATE:
      //
      // EmployeeID IN ()
      // --------------------------------------------------------

      if (
        employeeIDs.length === 0
      ) {

        this.weekilyPendigReportData = [];

        this.hasLoaded = true;

        this.isLoading = false;

        return;

      }


      query +=
        ` AND EmployeeID IN (${employeeIDs.join(',')})`;

    }


    // ==========================================================
    // API QUERY
    // ==========================================================

    const encodedQuery =
      encodeURIComponent(query);


    const apiUrl =
      `WeeklyPendingReportSelectallByQuery` +
      `?Query=${encodedQuery}` +
      `&OrderByColumns=TicketCreatedDate desc`;


    // ==========================================================
    // WEEKLY REPORT API
    // ==========================================================

    this.api.postUrlData(
      apiUrl,
      null
    ).subscribe(

      // ========================================================
      // REPORT SUCCESS
      // ========================================================

      (data: any) => {

        const reportRows: WeeklyPendingReport[] =
          data &&
            data.WeeklyPendingReportList
            ? data.WeeklyPendingReportList
            : [];


        // ------------------------------------------------------
        // EMPTY RESULT
        // ------------------------------------------------------

        if (
          reportRows.length === 0
        ) {

          this.weekilyPendigReportData = [];

          this.hasLoaded = true;

          this.isLoading = false;

          return;

        }


        // ------------------------------------------------------
        // NORMALIZE REPORT DATA
        // ------------------------------------------------------

        this.weekilyPendigReportData =
          reportRows.map(
            (row: any) => {

              return {

                ...row,

                TicketID:
                  Number(
                    row.TicketID
                  ),

                LastWorkingDate:
                  null,

                TicketStatus:
                  '',

                ClosedDate:
                  null,

                DelayedDays:
                  0

              };

            }
          );


        // ------------------------------------------------------
        // LOAD DETAILS FOR EVERY TICKET
        // ------------------------------------------------------

        this.loadAllTicketDetails();

      },

      // ========================================================
      // REPORT ERROR
      // ========================================================

      (error) => {

        console.error(
          'Failed to load weekly pending report:',
          error
        );

        this.weekilyPendigReportData = [];

        this.hasLoaded = true;

        this.isLoading = false;

        this.errorMsg =
          'Failed to load report. Please try again.';

      }

    );

  }


  // ============================================================
  // LOAD DETAILS FOR ALL TICKETS
  //
  // IMPORTANT:
  //
  // Every row uses its OWN TicketID.
  //
  // We do NOT use:
  //
  // this.weekilyPendigReportData[0].TicketID
  //
  // for all rows.
  //
  // forkJoin waits for ALL ticket requests to finish.
  // ============================================================

  private loadAllTicketDetails(): void {

    const ticketRequests:
      Observable<TicketDetailResult>[] =
      this.weekilyPendigReportData.map(
        (row: WeeklyPendingReport) =>
          this.loadTicketDetails(
            row.TicketID
          )
      );


    // ----------------------------------------------------------
    // Safety
    // ----------------------------------------------------------

    if (
      ticketRequests.length === 0
    ) {

      this.hasLoaded = true;

      this.isLoading = false;

      return;

    }


    // ==========================================================
    // WAIT FOR ALL TICKET REQUESTS
    // ==========================================================

    forkJoin(
      ticketRequests
    ).subscribe(

      // ========================================================
      // ALL SUCCESS
      // ========================================================

      (ticketDetails: TicketDetailResult[]) => {

        try {

          // ----------------------------------------------------
          // APPLY DETAILS TO THEIR OWN ROW
          // ----------------------------------------------------

          this.weekilyPendigReportData =
            this.weekilyPendigReportData.map(
              (
                row: WeeklyPendingReport,
                index: number
              ) => {

                const details =
                  ticketDetails[index];


                // ----------------------------------------------
                // CURRENT STATUS
                // ----------------------------------------------

                row.TicketStatus =
                  details.ticketStatus || '';


                // ----------------------------------------------
                // LATEST RESPONSE DATE
                // ----------------------------------------------

                row.LastWorkingDate =
                  details.lastWorkingDate || null;


                // ----------------------------------------------
                // CLOSED DATE
                // ----------------------------------------------

                row.ClosedDate =
                  details.closedDate || null;


                // ----------------------------------------------
                // CALCULATE DELAY
                // ----------------------------------------------
                if (
                  this.isClosedStatus(
                    row.TicketStatus
                  )
                ) {

                  // CLOSED TICKET
                  // Created Date -> Last Modification Date

                  row.DelayedDays =
                    this.calculateDelayedDays(
                      row.TicketCreatedDate,
                      row.LastWorkingDate
                    );

                } else {

                  // OPEN / PENDING TICKET
                  // Created Date -> Today

                  row.DelayedDays =
                    this.calculateDelayedDays(
                      row.TicketCreatedDate,
                      new Date()
                    );

                }


                return row;

              }
            );


          // ----------------------------------------------------
          // EVERYTHING IS FINISHED
          // ----------------------------------------------------

          this.hasLoaded = true;

          this.isLoading = false;

        } catch (error) {

          console.error(
            'Failed while processing ticket details:',
            error
          );

          this.weekilyPendigReportData = [];

          this.hasLoaded = true;

          this.isLoading = false;

          this.errorMsg =
            'Failed to load ticket details.';

        }

      },

      // ========================================================
      // ANY TICKET DETAIL API ERROR
      // ========================================================

      (error) => {

        console.error(
          'Failed to load ticket details:',
          error
        );

        this.weekilyPendigReportData = [];

        this.hasLoaded = true;

        this.isLoading = false;

        this.errorMsg =
          'Failed to load ticket details.';

      }

    );

  }


  // ============================================================
  // LOAD DETAILS FOR ONE TICKET
  //
  // TWO APIs:
  //
  // 1. TicketSelectAllByQuery
  // 2. TicketResponseSelectAllByQuery
  //
  // Both use THIS ticket's TicketID.
  // ============================================================
  private loadTicketDetails(
    ticketID: number
  ): Observable<TicketDetailResult> {

    const ticketQuery =
      encodeURIComponent(
        `TicketID=${Number(ticketID)}`
      );


    // ==========================================================
    // TICKET API
    // ==========================================================

    const ticketApi =
      this.api.postUrlData(
        `TicketSelectAllByQuery?Query=${ticketQuery}` +
        `&OrderByColumns=TicketID`,
        null
      );


    // ==========================================================
    // TICKET RESPONSE API
    // ==========================================================

    const responseApi =
      this.api.postUrlData(
        `TicketResponseSelectAllByQuery?Query=${ticketQuery}` +
        `&OrderByColumns=TicketResponseID`,
        null
      );


    // ==========================================================
    // CALL BOTH APIs
    // ==========================================================

    return forkJoin([
      ticketApi,
      responseApi
    ]).pipe(

      map((result: any[]) => {

        // ======================================================
        // RESULT 0 = TICKET API
        // RESULT 1 = RESPONSE API
        // ======================================================

        const ticketData =
          result[0];

        const responseData =
          result[1];


        console.log(
          '========================================'
        );

        console.log(
          'Ticket ID:',
          ticketID
        );

        console.log(
          'Ticket API:',
          ticketData
        );

        console.log(
          'Response API:',
          responseData
        );


        // ======================================================
        // GET TICKET LIST
        // ======================================================

        const ticketList =
          ticketData &&
            Array.isArray(
              ticketData.TicketList
            )
            ? ticketData.TicketList
            : [];


        // ======================================================
        // GET THIS TICKET
        // ======================================================

        const ticket =
          ticketList.length > 0
            ? ticketList[0]
            : null;


        // ======================================================
        // GET CURRENT TICKET STATUS
        // ======================================================

        const ticketStatus =
          ticket
            ? String(
              ticket.Status ||
              ticket.TicketStatus ||
              ticket.StatusName ||
              ticket.CurrentStatus ||
              ''
            ).trim()
            : '';


        // ======================================================
        // GET RESPONSE LIST
        // ======================================================

        const responses =
          responseData &&
            Array.isArray(
              responseData.TicketResponseList
            )
            ? responseData.TicketResponseList
            : [];


        // ======================================================
        // GET LATEST RESPONSE
        //
        // Based on DateModified
        // ======================================================

        const latestResponse =
          this.getLatestResponse(
            responses
          );


        const lastWorkingDate =
          latestResponse
            ? this.getResponseDate(
              latestResponse
            )
            : null;


        // ======================================================
        // GET CLOSED RESPONSE
        //
        // We search specifically for the response
        // that changed the ticket to Closed.
        // ======================================================

        const closedResponse =
          this.getClosedResponse(
            responses
          );


        const closedDate =
          closedResponse
            ? this.getResponseDate(
              closedResponse
            )
            : null;


        // ======================================================
        // DEBUG
        // ======================================================

        console.log(
          'FINAL TICKET RESULT:',
          {
            TicketID: ticketID,
            TicketStatus: ticketStatus,
            LastWorkingDate: lastWorkingDate,
            ClosedDate: closedDate
          }
        );


        // ======================================================
        // RETURN RESULT
        // ======================================================

        return {

          ticketID:
            Number(ticketID),

          ticketStatus:
            ticketStatus,

          lastWorkingDate:
            lastWorkingDate,

          closedDate:
            closedDate

        };

      }),

      catchError((error) => {

        // ======================================================
        // IMPORTANT
        //
        // If one ticket fails, don't destroy the whole report.
        // ======================================================

        console.error(
          'FAILED TO LOAD TICKET:',
          ticketID
        );

        console.error(
          error
        );


        return of({

          ticketID:
            Number(ticketID),

          ticketStatus:
            '',

          lastWorkingDate:
            null,

          closedDate:
            null

        });

      })

    );

  }
  // ============================================================
  // GET FIRST TICKET FROM API RESPONSE
  // ============================================================

  private getFirstTicket(
    data: any
  ): any {

    if (
      !data
    ) {

      return null;

    }


    // ----------------------------------------------------------
    // Common response:
    //
    // { TicketList: [...] }
    // ----------------------------------------------------------

    if (
      data.TicketList &&
      data.TicketList.length > 0
    ) {

      return data.TicketList[0];

    }


    // ----------------------------------------------------------
    // Possible alternative response
    // ----------------------------------------------------------

    if (
      data.Tickets &&
      data.Tickets.length > 0
    ) {

      return data.Tickets[0];

    }


    // ----------------------------------------------------------
    // Single object response
    // ----------------------------------------------------------

    if (
      data.TicketID
    ) {

      return data;

    }


    return null;

  }


  // ============================================================
  // GET TICKET STATUS
  //
  // Current status comes from Ticket API.
  //
  // NOT:
  //
  // WeeklyPendingReport.FromStatus
  // ============================================================

  private getTicketStatus(
    ticket: any
  ): string {

    if (
      !ticket
    ) {

      return '';

    }


    const status =
      ticket.Status ||
      ticket.TicketStatus ||
      ticket.StatusName ||
      ticket.CurrentStatus ||
      '';


    return String(
      status
    ).trim();

  }


  // ============================================================
  // GET TICKET RESPONSES
  // ============================================================

  private getTicketResponses(
    data: any
  ): any[] {

    if (
      !data
    ) {

      return [];

    }


    if (
      data.TicketResponseList &&
      Array.isArray(
        data.TicketResponseList
      )
    ) {

      return data.TicketResponseList;

    }


    if (
      data.TicketResponses &&
      Array.isArray(
        data.TicketResponses
      )
    ) {

      return data.TicketResponses;

    }


    return [];

  }


  // ============================================================
  // GET LATEST RESPONSE
  //
  // We calculate this ourselves using DateModified.
  //
  // This avoids depending on API ordering.
  // ============================================================

  private getLatestResponse(
    responses: any[]
  ): any {

    if (
      !responses ||
      responses.length === 0
    ) {

      return null;

    }


    let latestResponse: any = null;

    let latestTime: number = 0;


    responses.forEach(
      (response: any) => {

        const responseDate =
          this.getResponseDate(
            response
          );


        if (
          !responseDate
        ) {

          return;

        }


        const time =
          new Date(
            responseDate
          ).getTime();


        if (
          !isNaN(time) &&
          time > latestTime
        ) {

          latestTime = time;

          latestResponse = response;

        }

      }
    );


    return latestResponse;

  }


  // ============================================================
  // GET RESPONSE DATE
  // ============================================================

  private getResponseDate(
    response: any
  ): any {

    if (
      !response
    ) {

      return null;

    }


    return (
      response.DateModified ||
      response.dateModified ||
      response.ModifiedDate ||
      response.DateAdded ||
      null
    );

  }


  // ============================================================
  // FIND CLOSED RESPONSE
  //
  // We DO NOT assume the latest response is the close event.
  //
  // We look for status information indicating:
  //
  //      -> Closed
  //
  // Examples supported:
  //
  // Status = Closed
  // ToStatus = Closed
  // NewStatus = Closed
  // Description contains:
  // "to Closed"
  // "Status changed to Closed"
  // "Status changed from Pending to Closed"
  // ============================================================

  private getClosedResponse(
    responses: any[]
  ): any {

    if (
      !responses ||
      responses.length === 0
    ) {

      return null;

    }


    // ----------------------------------------------------------
    // Sort oldest -> newest
    //
    // We want the response where the ticket actually became
    // Closed.
    // ----------------------------------------------------------

    const sortedResponses =
      [...responses].sort(
        (a: any, b: any) => {

          const dateA =
            this.getResponseDate(a);

          const dateB =
            this.getResponseDate(b);


          const timeA =
            dateA
              ? new Date(dateA).getTime()
              : 0;

          const timeB =
            dateB
              ? new Date(dateB).getTime()
              : 0;


          return timeA - timeB;

        }
      );


    for (
      let i = 0;
      i < sortedResponses.length;
      i++
    ) {

      const response =
        sortedResponses[i];


      if (
        this.responseRepresentsClosed(
          response
        )
      ) {

        return response;

      }

    }


    return null;

  }


  // ============================================================
  // CHECK WHETHER RESPONSE REPRESENTS CLOSED
  // ============================================================

  private responseRepresentsClosed(
    response: any
  ): boolean {

    if (
      !response
    ) {

      return false;

    }


    // ----------------------------------------------------------
    // Explicit status fields
    // ----------------------------------------------------------

    const directStatus =
      String(
        response.Status ||
        response.TicketStatus ||
        response.ToStatus ||
        response.NewStatus ||
        response.StatusName ||
        ''
      )
        .trim()
        .toLowerCase();


    if (
      directStatus === 'closed'
    ) {

      return true;

    }


    // ----------------------------------------------------------
    // Description
    // ----------------------------------------------------------

    const description =
      String(
        response.Description ||
        ''
      )
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();


    if (
      !description
    ) {

      return false;

    }


    // ----------------------------------------------------------
    // Common status-change descriptions
    //
    // Example:
    //
    // Status changed from <b>In-Progress</b> to <b>Closed</b>.
    // ----------------------------------------------------------

    if (
      /status\s+changed\s+from[\s\S]*?\bto\s+closed\b/i
        .test(description)
    ) {

      return true;

    }


    if (
      /\bto\s+closed\b/i
        .test(description)
    ) {

      return true;

    }


    if (
      /\bstatus\b[\s\S]*?\bclosed\b/i
        .test(description)
    ) {

      return true;

    }


    return false;

  }


  // ============================================================
  // CHECK CLOSED STATUS
  // ============================================================

  private isClosedStatus(
    status: string
  ): boolean {

    return (
      String(
        status || ''
      )
        .trim()
        .toLowerCase() === 'closed'
    );

  }


  // ============================================================
  // CALCULATE DELAYED DAYS
  //
  // OPEN TICKET:
  //
  // TicketCreatedDate -> Today
  //
  // CLOSED TICKET:
  //
  // TicketCreatedDate -> ClosedDate
  //
  // Time portion is removed.
  // ============================================================

  private calculateDelayedDays(
    createdDateValue: any,
    endDateValue: any
  ): number {

    if (
      !createdDateValue ||
      !endDateValue
    ) {

      return 0;

    }


    const createdDate =
      new Date(
        createdDateValue
      );


    const endDate =
      new Date(
        endDateValue
      );


    if (
      isNaN(
        createdDate.getTime()
      ) ||
      isNaN(
        endDate.getTime()
      )
    ) {

      return 0;

    }


    // ----------------------------------------------------------
    // Remove time
    // ----------------------------------------------------------

    createdDate.setHours(
      0,
      0,
      0,
      0
    );

    endDate.setHours(
      0,
      0,
      0,
      0
    );


    // ----------------------------------------------------------
    // Difference
    // ----------------------------------------------------------

    const difference =
      endDate.getTime() -
      createdDate.getTime();


    const days =
      Math.floor(
        difference / 86400000
      );


    return days > 0
      ? days
      : 0;

  }


  // ============================================================
  // DELAY CSS CLASS
  // ============================================================

  getDelayedClass(
    delayedDays: number
  ): string {

    if (
      delayedDays === null ||
      delayedDays === undefined
    ) {

      return '';

    }


    if (
      delayedDays >= 6
    ) {

      return 'delay-critical';

    }


    if (
      delayedDays >= 3
    ) {

      return 'delay-warning';

    }


    return 'delay-normal';

  }

  openTicketResponse(row: WeeklyPendingReport): void {

    if (!row || !row.TicketID) {
      console.error('Invalid ticket row:', row);
      return;
    }

    const ticketID = Number(row.TicketID);

    console.log('Clicked Ticket ID:', ticketID);

    const query = encodeURIComponent(
      `TicketID=${ticketID}`
    );

    this.api.postUrlData(
      `TicketSelectAllByQuery?Query=${query}&OrderByColumns=TicketID`,
      null
    ).subscribe(

      (data: any) => {

        console.log('Ticket API Response:', data);

        const ticketList =
          data && Array.isArray(data.TicketList)
            ? data.TicketList
            : [];

        if (ticketList.length === 0) {

          console.error(
            'Ticket not found:',
            ticketID
          );

          return;
        }

        const ticket = ticketList[0];

        console.log('Complete Ticket:', ticket);

        // Pass ticket to TicketResponseComponent
        this.selectedTicketArray = [ticket];

        // Open Smart Window
        setTimeout(() => {

          if (this.ticketResponseWindow) {

            console.log('Opening Ticket Response Smart Window');

            this.ticketResponseWindow.open();

            setTimeout(() => {

              const windowElement =
                this.ticketResponseWindow.nativeElement;

              const windowWidth =
                windowElement.offsetWidth;

              const windowHeight =
                windowElement.offsetHeight;

              const left =
                Math.max(
                  0,
                  (window.innerWidth - windowWidth) / 2
                );

              const top =
                Math.max(
                  0,
                  (window.innerHeight - windowHeight) / 2
                );

              windowElement.style.left =
                `${left}px`;

              windowElement.style.top =
                `${top}px`;

            }, 100);

          } else {

            console.error(
              'ticketResponseWindow is undefined'
            );

          }

        }, 100);

      },

      (error) => {

        console.error(
          'Failed to load ticket:',
          ticketID,
          error
        );

      }
    );
  }

  sortTable(column: string): void {

    // If clicking the same column, reverse direction
    if (this.sortColumn === column) {

      this.sortDirection =
        this.sortDirection === 'asc'
          ? 'desc'
          : 'asc';

    } else {

      // New column starts High -> Low
      this.sortColumn = column;
      this.sortDirection = 'desc';

    }

    this.weekilyPendigReportData =
      [...this.weekilyPendigReportData].sort(
        (a: any, b: any) => {

          let valueA = a[column];
          let valueB = b[column];

          // -----------------------------------------
          // DATE COLUMNS
          // -----------------------------------------

          if (
            column === 'TicketCreatedDate' ||
            column === 'LastWorkingDate'
          ) {

            valueA =
              valueA
                ? new Date(valueA).getTime()
                : 0;

            valueB =
              valueB
                ? new Date(valueB).getTime()
                : 0;

          }

          // -----------------------------------------
          // NUMBER COLUMNS
          // -----------------------------------------

          else if (
            column === 'DelayedDays' ||
            column === 'TicketID' ||
            column === 'EmployeeID'
          ) {

            valueA =
              Number(valueA) || 0;

            valueB =
              Number(valueB) || 0;

          }

          // -----------------------------------------
          // TEXT COLUMNS
          // -----------------------------------------

          else {

            valueA =
              String(valueA || '')
                .toLowerCase();

            valueB =
              String(valueB || '')
                .toLowerCase();

          }

          // -----------------------------------------
          // COMPARE
          // -----------------------------------------

          if (valueA < valueB) {

            return this.sortDirection === 'asc'
              ? -1
              : 1;

          }

          if (valueA > valueB) {

            return this.sortDirection === 'asc'
              ? 1
              : -1;

          }

          return 0;

        }
      );

  }

  getSortIcon(column: string): string {

    if (this.sortColumn !== column) {
      return '↕';
    }

    return this.sortDirection === 'asc'
      ? '↑'
      : '↓';
  }
}