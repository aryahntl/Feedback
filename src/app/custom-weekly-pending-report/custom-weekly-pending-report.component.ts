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

interface TicketDetailResult {
  ticketID: number;
  ticketStatus: string;
  lastWorkingDate: any;
  closedDate: any;
}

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

  hasLoaded: boolean = false;

  isLoading: boolean = false;

  weekilyPendigReportData: WeeklyPendingReport[] = [];

  fromDate: string = '';

  toDate: string = '';

  dateRangeError: string = '';

  errorMsg: string = '';

  globalOrg: GlobalSelectedOrg = null;

  private organizationSubscription: Subscription;

  selectedUserRoleID: number = -1;

  UserRoleNameList: UserRole[] = [];

  EmployeeNameList: Employee[] = [];

  FilteredEmployeeList: Employee[] = [];

  selectedEmployeeID: number = -1;

  isEmployeeDropdownOpen: boolean = false;

  employeeSearchText: string = '';

  filteredEmployeeOptions: Employee[] = [];

  loggedInUser: string = '';

  loggedInEmployeeID: number = null;

  constructor(
    private api: Api,
    private OrgService: OrganizationService,
    private router: Router
  ) {
  }

  ngOnInit(): void {

    const today = new Date();

    const fourteenDaysAgo = new Date(today);

    fourteenDaysAgo.setDate(
      today.getDate() - 14
    );

    this.fromDate =
      this.toDateInputFormat(fourteenDaysAgo);

    this.toDate =
      this.toDateInputFormat(today);

    this.loadLoggedInUser();

    this.UserRoleData();

    this.organizationSubscription =
      this.OrgService.currentOrg.subscribe(
        (organization: GlobalSelectedOrg) => {

          this.globalOrg = organization;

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

  ngOnDestroy(): void {

    if (this.organizationSubscription) {
      this.organizationSubscription.unsubscribe();
    }

  }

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

  UserRoleData(): void {

    const organizationID =
      this.getOrganizationID();

    if (!organizationID) {

      this.UserRoleNameList = [];
      this.EmployeeNameList = [];
      this.filteredEmployeeOptions = [];

      this.errorMsg =
        'Organization is not selected.';

      return;
    }

    this.errorMsg = '';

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

  loadAllSupportAgents(
    selectedUserRoleID: number
  ): void {

    const organizationID =
      this.getOrganizationID();

    if (!organizationID) {

      this.EmployeeNameList = [];
      this.filteredEmployeeOptions = [];

      return;
    }

    let query =
      `OrganizationID=${organizationID}` +
      ` and IsSupportAgent=1` +
      ` and IsActive=1`;

    if (
      selectedUserRoleID !== -1 &&
      selectedUserRoleID !== null &&
      selectedUserRoleID !== undefined
    ) {

      query +=
        ` and UserRoleID=${selectedUserRoleID}`;

    }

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

        this.EmployeeNameList =
          employees.sort(
            (a: Employee, b: Employee) =>
              (a.FullName || '').localeCompare(
                b.FullName || ''
              )
          );


        this.FilteredEmployeeList =
          [...this.EmployeeNameList];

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

  openEmployeeDropdown(): void {

    this.isEmployeeDropdownOpen = true;

    this.filteredEmployeeOptions =
      [...this.EmployeeNameList];

  }


  closeEmployeeDropdown(): void {

    this.isEmployeeDropdownOpen = false;

  }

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

  selectEmployee(
    employeeID: number
  ): void {

    this.selectedEmployeeID =
      Number(employeeID);

    this.isEmployeeDropdownOpen =
      false;

    this.employeeSearchText = '';

  }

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

  FillWeekplyPendingReportTable(): void {

    this.dateRangeError = '';

    this.errorMsg = '';

    this.hasLoaded = false;

    this.isLoading = false;

    this.weekilyPendigReportData = [];

    const organizationID =
      this.getOrganizationID();


    if (!organizationID) {

      this.errorMsg =
        'Organization is not selected.';

      return;

    }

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

    this.isLoading = true;

    this.hasLoaded = false;

    const nextDate =
      this.getNextDate(this.toDate);

    let query =
      `OrganizationID=${organizationID}` +
      ` and DateAdded >= '${this.fromDate}'` +
      ` and DateAdded < '${nextDate}'`;

    if (
      this.selectedEmployeeID !== -1
    ) {

      query +=
        ` AND EmployeeID=${this.selectedEmployeeID}`;

    } else {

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

    const encodedQuery =
      encodeURIComponent(query);


    const apiUrl =
      `WeeklyPendingReportSelectallByQuery` +
      `?Query=${encodedQuery}` +
      `&OrderByColumns=TicketCreatedDate desc`;

    this.api.postUrlData(
      apiUrl,
      null
    ).subscribe(

      (data: any) => {

        const reportRows: WeeklyPendingReport[] =
          data &&
            data.WeeklyPendingReportList
            ? data.WeeklyPendingReportList
            : [];

        if (
          reportRows.length === 0
        ) {

          this.weekilyPendigReportData = [];

          this.hasLoaded = true;

          this.isLoading = false;

          return;

        }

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

        this.loadAllTicketDetails();

      },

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

  private loadAllTicketDetails(): void {

    const ticketRequests:
      Observable<TicketDetailResult>[] =
      this.weekilyPendigReportData.map(
        (row: WeeklyPendingReport) =>
          this.loadTicketDetails(
            row.TicketID
          )
      );

    if (
      ticketRequests.length === 0
    ) {

      this.hasLoaded = true;

      this.isLoading = false;

      return;

    }

    forkJoin(
      ticketRequests
    ).subscribe(

      (ticketDetails: TicketDetailResult[]) => {

        try {

          this.weekilyPendigReportData =
            this.weekilyPendigReportData.map(
              (
                row: WeeklyPendingReport,
                index: number
              ) => {

                const details =
                  ticketDetails[index];

                row.TicketStatus =
                  details.ticketStatus || '';

                row.LastWorkingDate =
                  details.lastWorkingDate || null;

                row.ClosedDate =
                  details.closedDate || null;
                if (
                  this.isClosedStatus(
                    row.TicketStatus
                  )
                ) {

                  row.DelayedDays =
                    this.calculateDelayedDays(
                      this.addDays(
                        row.TicketCreatedDate,
                        3
                      ),
                      row.LastWorkingDate
                    );
                } else {

                  row.DelayedDays =
                    this.calculateDelayedDays(
                      this.addDays(
                        row.TicketCreatedDate,
                        3
                      ),
                      new Date()
                    );

                }


                return row;

              }
            );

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

  private loadTicketDetails(
    ticketID: number
  ): Observable<TicketDetailResult> {

    const ticketQuery =
      encodeURIComponent(
        `TicketID=${Number(ticketID)}`
      );


    const ticketApi =
      this.api.postUrlData(
        `TicketSelectAllByQuery?Query=${ticketQuery}` +
        `&OrderByColumns=TicketID`,
        null
      );


    const responseApi =
      this.api.postUrlData(
        `TicketResponseSelectAllByQuery?Query=${ticketQuery}` +
        `&OrderByColumns=TicketResponseID`,
        null
      );


    return forkJoin([
      ticketApi,
      responseApi
    ]).pipe(

      map((result: any[]) => {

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

        const ticketList =
          ticketData &&
            Array.isArray(
              ticketData.TicketList
            )
            ? ticketData.TicketList
            : [];

        const ticket =
          ticketList.length > 0
            ? ticketList[0]
            : null;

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

        const responses =
          responseData &&
            Array.isArray(
              responseData.TicketResponseList
            )
            ? responseData.TicketResponseList
            : [];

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


        console.log(
          'FINAL TICKET RESULT:',
          {
            TicketID: ticketID,
            TicketStatus: ticketStatus,
            LastWorkingDate: lastWorkingDate,
            ClosedDate: closedDate
          }
        );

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


  private getFirstTicket(
    data: any
  ): any {

    if (
      !data
    ) {

      return null;

    }

    if (
      data.TicketList &&
      data.TicketList.length > 0
    ) {

      return data.TicketList[0];

    }


    if (
      data.Tickets &&
      data.Tickets.length > 0
    ) {

      return data.Tickets[0];

    }


    if (
      data.TicketID
    ) {

      return data;

    }


    return null;

  }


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

  private getClosedResponse(
    responses: any[]
  ): any {

    if (
      !responses ||
      responses.length === 0
    ) {

      return null;

    }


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


  private responseRepresentsClosed(
    response: any
  ): boolean {

    if (
      !response
    ) {

      return false;

    }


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


  private addDays(
    dateValue: any,
    days: number
  ): Date | null {

    if (!dateValue) {
      return null;
    }

    const date = new Date(dateValue);

    if (isNaN(date.getTime())) {
      return null;
    }

    date.setDate(
      date.getDate() + days
    );

    return date;
  }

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

          else {

            valueA =
              String(valueA || '')
                .toLowerCase();

            valueB =
              String(valueB || '')
                .toLowerCase();

          }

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