import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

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

interface Customer {
  CustomerID: number;
  OrganizationID: number;
  CustomerCode?: string;
  Name: string;
  PhoneNumber?: string;
}

interface Department {
  DepartmentID: number;
  OrganizationID: number;
  Name: string;
  IsActive?: boolean;
}

interface AgentRow {
  AgentID: number;
  Name: string;
  TotalTickets: number;
  TicketsResolved: number;
  TicketsClosed: number;
  TicketsOpen: number;
  FirstResponseDue: number;
  ResolutionRate: number;
  ClosureRate: number;
  PerformanceScore: number;
  PerformanceStatus: 'Excellent' | 'Good' | 'Average' | 'Needs Attention' | '';
  OpenRate: number;
  TicketsInProgress: number;
}

type DateRangeOption = 'Current Month' | 'Last Month' | 'Last 3 Months' | 'Last 6 Months' | 'Last 12 Months';


@Component({
  selector: 'app-agent-report-card',
  templateUrl: './agent-report-card.component.html',
  styleUrls: ['./agent-report-card.component.css']
})
export class AgentReportCardComponent implements OnInit, OnDestroy {

  // ==========================================================
  // DATA
  // ==========================================================
  TicketArray: any[] = [];
  agents: AgentRow[] = [];
  filteredAgents: AgentRow[] = [];

  customerList: Customer[] = [];
  departmentList: Department[] = [];
  agentList: { AgentID: number; Name: string; UserRoleID?: number }[] = [];
  UserRoleNameList: UserRole[] = [];
  EmployeeNameList: Employee[] = [];

  // ==========================================================
  // ORGANIZATION
  // ==========================================================
  globalOrg: GlobalSelectedOrg = null;
  organizationID: number | null = null;

  // ==========================================================
  // FILTERS
  // ==========================================================
  selectedDateRange: DateRangeOption = 'Last 6 Months';
  selectedCustomer: string = 'All Companies';   // template binds Name
  selectedDepartment: number | 'All Departments' = 'All Departments';
  selectedAgent: number | 'All Agents' = 'All Agents';
  selectedUserRoleID: number = -1;

  // ==========================================================
  // STATE
  // ==========================================================
  showReport = false;
  isLoading = false;
  errorMsg = '';

  // ==========================================================
  // LIFECYCLE HELPERS
  // ==========================================================
  private destroy$ = new Subject<void>();
  private reportSub: Subscription | null = null;
  private orgSub: Subscription | null = null;

  constructor(
    private api: Api,
    private organizationService: OrganizationService
  ) { }

  // ==========================================================
  // INIT
  // ==========================================================
  ngOnInit(): void {
    this.orgSub = this.organizationService.currentOrg
      .pipe(takeUntil(this.destroy$))
      .subscribe((org: GlobalSelectedOrg) => {
        this.globalOrg = org;
        this.organizationID = this.resolveOrganizationID(org);

        if (!this.organizationID) {
          this.clearAllLists();
          this.errorMsg = 'Organization is not selected.';
          return;
        }

        this.errorMsg = '';
        this.loadDropdownData();
        this.loadUserRoles();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.reportSub) { this.reportSub.unsubscribe(); }
    if (this.orgSub) { this.orgSub.unsubscribe(); }
  }

  // ==========================================================
  // ORGANIZATION
  // ==========================================================
  // private resolveOrganizationID(org: GlobalSelectedOrg): number | null {
  //   // Production: come from OrganizationService.
  //   // Fallback: localStorage (helps on hard reload before subject emits).
  //   const fromOrg = org && org.organizationID
  //     ? Number(org.organizationID)
  //     : NaN;

  //   if (!isNaN(fromOrg) && fromOrg > 0) { return fromOrg; }

  //   const stored = Number(localStorage.getItem('currentOrgID'));
  //   return stored > 0 ? stored : null;
  // }

  private resolveOrganizationID(org): number | null {
    return 4022; // LOCAL TESTING
  }

  private clearAllLists(): void {
    this.customerList = [];
    this.departmentList = [];
    this.UserRoleNameList = [];
    this.EmployeeNameList = [];
    this.agentList = [];
    this.agents = [];
    this.filteredAgents = [];
    this.TicketArray = [];
    this.showReport = false;
  }

  // ==========================================================
  // DROPDOWNS
  // ==========================================================
  private loadDropdownData(): void {
    if (!this.organizationID) { return; }

    this.api.postUrlData(
      `CustomerSelectAllByOrganizationID?organizationID=${this.organizationID}`,
      null
    )
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (data: any) => {
          this.customerList = data && data.CustomerList ? data.CustomerList : [];
        },
        (error) => {
          console.error('Customer API error:', error);
          this.customerList = [];
        }
      );

    this.api.postUrlData(
      `DepartmentSelectAllByOrganizationID?organizationID=${this.organizationID}`,
      null
    )
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (data: any) => {
          this.departmentList = data && data.DepartmentList ? data.DepartmentList : [];
        },
        (error) => {
          console.error('Department API error:', error);
          this.departmentList = [];
        }
      );
  }

  // ==========================================================
  // USER ROLES
  // ==========================================================
  private loadUserRoles(): void {
    if (!this.organizationID) {
      this.UserRoleNameList = [];
      this.EmployeeNameList = [];
      this.agentList = [];
      return;
    }

    this.api.postUrlData(
      `UserRoleSelectAllByOrganizationID?OrganizationID=${this.organizationID}`,
      null
    )
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (data: any) => {
          this.UserRoleNameList = data && data.UserRoleList ? data.UserRoleList : [];
          this.loadSupportAgents();
        },
        (error) => {
          console.error('UserRole API error:', error);
          this.UserRoleNameList = [];
          this.loadSupportAgents(); // still try
        }
      );
  }

  // ==========================================================
  // SUPPORT AGENTS  (same source as Weekly Pending Report)
  // ==========================================================
  private loadSupportAgents(): void {
    if (!this.organizationID) {
      this.EmployeeNameList = [];
      this.agentList = [];
      return;
    }

    let query =
      `OrganizationID=${this.organizationID}` +
      ` and IsSupportAgent=1` +
      ` and IsActive=1`;

    if (
      this.selectedUserRoleID !== -1 &&
      this.selectedUserRoleID !== null &&
      this.selectedUserRoleID !== undefined
    ) {
      query += ` and UserRoleID=${Number(this.selectedUserRoleID)}`;
    }

    const url =
      `EmployeeSelectAllByQuery?Query=${encodeURIComponent(query)}` +
      `&OrderByColumns=${encodeURIComponent('FullName')}`;

    this.api.postUrlData(url, null)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (data: any) => {
          const employees: Employee[] = data && data.EmployeeList
            ? data.EmployeeList
            : [];

          this.EmployeeNameList = employees.sort(
            (a, b) => (a.FullName || '').localeCompare(b.FullName || '')
          );

          this.agentList = this.EmployeeNameList.map(e => ({
            AgentID: Number(e.EmployeeID),
            Name: e.FullName,
            UserRoleID: e.UserRoleID
          }));
        },
        (error) => {
          console.error('Employee API error:', error);
          this.EmployeeNameList = [];
          this.agentList = [];
        }
      );
  }

  onUserRoleChange(): void {
    this.selectedAgent = 'All Agents';
    this.loadSupportAgents();
  }

  // ==========================================================
  // SHOW REPORT
  // ==========================================================
  showAgentReport(): void {
    if (!this.organizationID) {
      this.errorMsg = 'Organization is not selected.';
      return;
    }

    // Cancel any in-flight previous request
    if (this.reportSub) { this.reportSub.unsubscribe(); }

    this.errorMsg = '';
    this.isLoading = true;
    this.showReport = false;
    this.TicketArray = [];
    this.agents = [];
    this.filteredAgents = [];

    // ------ Build Query -----------------------------------
    let query =
      `OrganizationID=${this.organizationID}` +
      ` AND ${this.getDateCondition()}`;

    if (
      this.selectedCustomer &&
      this.selectedCustomer !== 'All Companies'
    ) {
      query += ` AND Name='${this.escapeQueryValue(String(this.selectedCustomer))}'`;
    }

    if (
      this.selectedAgent &&
      this.selectedAgent !== 'All Agents'
    ) {
      query += ` AND AssignedToEmployeeID=${Number(this.selectedAgent)}`;
    }

    if (
      this.departmentList.length > 0 &&
      this.selectedDepartment &&
      this.selectedDepartment !== 'All Departments'
    ) {
      query += ` AND DepartmentID=${Number(this.selectedDepartment)}`;
    }

    const url =
      `TicketSelectAllByQuery` +
      `?Query=${encodeURIComponent(query)}` +
      `&OrderByColumns=${encodeURIComponent('AssignedToEmployeeID')}`;

    // ------ Call ------------------------------------------
    this.reportSub = this.api.postUrlData(url, null)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => { this.isLoading = false; })
      )
      .subscribe(
        (data: any) => {
          this.TicketArray = data && data.TicketList ? data.TicketList : [];
          this.createAgentReport();
          this.showReport = true;
        },
        (error) => {
          console.error('Report API error:', error);
          this.TicketArray = [];
          this.agents = [];
          this.filteredAgents = [];
          this.showReport = false;
          this.errorMsg = 'Failed to load report. Please try again.';
        }
      );
  }


  private getDateCondition(): string {
    const today = new Date();

    let fromDate: Date;

    switch (this.selectedDateRange) {

      case 'Current Month':

        fromDate = new Date(
          today.getFullYear(),
          today.getMonth(),
          1
        );

        break;


      // ======================================================
      // LAST MONTH
      // Rolling previous 1 month
      // ======================================================
      case 'Last Month':

        fromDate = new Date(today);

        fromDate.setMonth(
          today.getMonth() - 1
        );

        break;


      // ======================================================
      case 'Last 3 Months':

        fromDate = new Date(today);

        fromDate.setMonth(
          today.getMonth() - 3
        );

        break;

      case 'Last 6 Months':

        fromDate = new Date(today);

        fromDate.setMonth(
          today.getMonth() - 6
        );

        break;

      case 'Last 12 Months':

        fromDate = new Date(today);

        fromDate.setMonth(
          today.getMonth() - 12
        );

        break;

      default:

        fromDate = new Date(today);

        fromDate.setMonth(
          today.getMonth() - 6
        );

        break;
    }


    const from = this.formatDate(fromDate);

    const nextDay = new Date(today);

    nextDay.setDate(
      today.getDate() + 1
    );


    const toExclusive =
      this.formatDate(nextDay);


    return (
      `DateAdded >= '${from}'` +
      ` AND DateAdded < '${toExclusive}'`
    );
  }

  private formatDate(date: Date): string {
    const y = date.getFullYear();
    const m = ('0' + (date.getMonth() + 1)).slice(-2);
    const d = ('0' + date.getDate()).slice(-2);
    return `${y}-${m}-${d}`;
  }

  private escapeQueryValue(value: string): string {
    return (value || '').replace(/'/g, "''");
  }

  // ==========================================================
  // BUILD REPORT
  // ==========================================================
  private createAgentReport(): void {
    const agentMap = new Map<number, AgentRow>();

    for (const ticket of this.TicketArray) {

      const agentID = Number(ticket.AssignedToEmployeeID || 0);

      if (!agentID) {
        continue;
      }

      let agent = agentMap.get(agentID);

      if (!agent) {

        const employee = this.EmployeeNameList.find(
          (e) => Number(e.EmployeeID) === agentID
        );

        // Employee is not in the selected Support Agent list.
        // Ignore this ticket for the agent report.
        if (!employee) {
          continue;
        }

        const name = employee.FullName;

        agent = {
          AgentID: agentID,
          Name: name,

          TotalTickets: 0,
          TicketsResolved: 0,
          TicketsClosed: 0,
          TicketsOpen: 0,
          TicketsInProgress: 0,
          FirstResponseDue: 0,

          ResolutionRate: 0,
          ClosureRate: 0,
          OpenRate: 0,

          PerformanceScore: 0,
          PerformanceStatus: ''
        };

        agentMap.set(agentID, agent);
      }

      agent.TotalTickets++;

      const status = String(ticket.Status || '')
        .trim()
        .toLowerCase();

      if (status === 'resolved') { agent.TicketsResolved++; }

      if (status === 'closed') { agent.TicketsClosed++; }

      if (status === 'open') { agent.TicketsOpen++; }

      if (status === 'in-progress' || status === 'in progress') { agent.TicketsInProgress++; }

      if (ticket.FirstResponseDue === true && status === 'open') { agent.FirstResponseDue++; }
    }

    agentMap.forEach((agent) => {

      if (agent.TotalTickets > 0) {

        agent.ResolutionRate =
          ((agent.TicketsResolved) / agent.TotalTickets) * 100;

        agent.ClosureRate =
          (agent.TicketsClosed / agent.TotalTickets) * 100;

        agent.OpenRate =
          (agent.TicketsOpen / agent.TotalTickets) * 100;

        agent.PerformanceScore =
          (agent.ResolutionRate * 0.05) +
          (agent.ClosureRate * 0.95);
      }


      if (agent.PerformanceScore >= 90) {

        agent.PerformanceStatus = 'Excellent';

      } else if (agent.PerformanceScore >= 75) {

        agent.PerformanceStatus = 'Good';

      } else if (agent.PerformanceScore >= 60) {

        agent.PerformanceStatus = 'Average';

      } else {

        agent.PerformanceStatus = 'Needs Attention';
      }
    });

    // ======================================================
    // SORT BY PERFORMANCE SCORE
    // ======================================================

    this.agents = Array.from(agentMap.values())
      .sort((a, b) => b.PerformanceScore - a.PerformanceScore);

    this.filteredAgents = [...this.agents];
  }

  // ==========================================================
  // TEMPLATE HELPERS
  // ==========================================================
  getPerformanceClass(status: string): string {
    switch (status) {
      case 'Excellent': return 'text-success';
      case 'Good': return 'text-primary';
      case 'Average': return 'text-warning';
      case 'Needs Attention': return 'text-danger';
      default: return '';
    }
  }

  resetFilters(): void {
    this.selectedDateRange = 'Last 6 Months';
    this.selectedCustomer = 'All Companies';
    this.selectedDepartment = 'All Departments';
    this.selectedAgent = 'All Agents';
    this.selectedUserRoleID = -1;

    this.showReport = false;
    this.TicketArray = [];
    this.agents = [];
    this.filteredAgents = [];
    this.errorMsg = '';

    this.loadSupportAgents(); // reload full agent list for the newly-reset role
  }
}