import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Api } from '../services/api';
import { GlobalSelectedOrg, OrganizationService } from '../services/organization.service';


interface EmployeeGroup {
  employeeID: number;
  employeeName: string;
  groupedTickets: { [status: string]: any[] };
}

@Component({
  selector: 'app-custom-weekly-pending-report',
  templateUrl: './custom-weekly-pending-report.component.html',
  styleUrls: ['./custom-weekly-pending-report.component.css']
})
export class CustomWeeklyPendingReportComponent implements OnInit {

  hasLoaded: boolean = false;   
  isLoading: boolean = false;   
  globalOrg: GlobalSelectedOrg;
  weekilyPendigReportData: any = [];
  fromDate: string = '';
  toDate: string = '';
  dateRangeError: string = '';
  selectedUserRoleID: any = -1;
  UserRoleNameList: any = [];
  EmployeeNameList: any[] = [];
  FilteredEmployeeList: any[] = [];
  private employeeFilterSubject = new Subject<string>();
  private filterSub: Subscription;
  employeeFilterText: string = '';
  filteredEmployeeGroups: any[] = [];
  employeeGroups: EmployeeGroup[] = [];
  loggedInUser: string = '';
  loggedInEmployeeID: any = '';
  selectedEmployeeID: any = -1;



  constructor(private api: Api, private OrgService: OrganizationService, private router: Router) {
    this.OrgService.currentOrg.subscribe(item => this.globalOrg = item);
  }

  ngOnInit() {
    // Default the filter to the current week (Monday -> today) so the
    // date pickers aren't empty, but do NOT auto-fetch — user clicks
    // "Show Report" explicitly.
    const today = new Date();
    const day = today.getDay(); // 0 = Sunday ... 6 = Saturday
    const diffToMonday = day === 0 ? 6 : day - 1;

    const monday = new Date(today);
    monday.setDate(today.getDate() - diffToMonday);

    this.fromDate = this.toDateInputFormat(monday);
    this.toDate = this.toDateInputFormat(today);

    this.UserRoleData();
    this.loadAllSupportAgents(this.selectedUserRoleID);
    // existing init code...

    this.filterSub = this.employeeFilterSubject
      .pipe(
        debounceTime(300),        // waits 300ms after user stops typing
        distinctUntilChanged()    // skips call if value unchanged
      )
      .subscribe((term: string) => {
        this.applyEmployeeFilter(term);
      });
  }

  applyEmployeeFilter(term: string): void {
    if (!term.trim()) {
      this.filteredEmployeeGroups = this.employeeGroups;
      return;
    }
    const lower = term.trim().toLowerCase();
    this.filteredEmployeeGroups = this.employeeGroups.filter(g =>
      g.employeeName.toLowerCase().includes(lower)
    );
    try {
      this.loggedInUser = localStorage.getItem('LoggedInUser');
      this.loggedInEmployeeID = localStorage.getItem('EmployeeID');
    } catch { }
  }

  private toDateInputFormat(d: Date): string {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  isEmployeeDropdownOpen: boolean = false;
  employeeSearchText: string = '';
  filteredEmployeeOptions: any[] = [];

  get isAllEmployeeView(): boolean {
    return this.selectedEmployeeID == -1;
  }

  openEmployeeDropdown() {
    this.isEmployeeDropdownOpen = true;
    this.employeeSearchText = '';
    this.filteredEmployeeOptions = [...this.EmployeeNameList];
  }

  closeEmployeeDropdown() {
    this.isEmployeeDropdownOpen = false;
  }

  onEmployeeSearchInput(event: any) {
    const term = (event.target.value || '').toLowerCase().trim();
    this.employeeSearchText = event.target.value;
    this.filteredEmployeeOptions = term
      ? this.EmployeeNameList.filter(e => (e.FullName || '').toLowerCase().includes(term))
      : [...this.EmployeeNameList];
  }

  selectEmployee(employeeID: any) {
    this.selectedEmployeeID = employeeID;
    this.isEmployeeDropdownOpen = false;
    this.employeeSearchText = '';
  }

  getEmployeeDropdownLabel(): string {
    if (this.isEmployeeDropdownOpen) {
      return this.employeeSearchText;
    }
    if (this.selectedEmployeeID == -1) {
      return 'All Employees';
    }
    const emp = this.EmployeeNameList.find(e => e.EmployeeID == this.selectedEmployeeID);
    return emp ? emp.FullName : 'All Employees';
  }

  FillWeekplyPendingReportTable() {
    this.dateRangeError = '';

    if (!this.fromDate || !this.toDate) {
      this.dateRangeError = 'Please select both From and To dates.';
      return;
    }

    if (new Date(this.fromDate) > new Date(this.toDate)) {
      this.dateRangeError = 'From date cannot be after To date.';
      return;
    }

    this.isLoading = true;

    let query = "OrganizationID=" + this.globalOrg.organizationID +" and DateAdded >='" + this.fromDate +"' and DateAdded <='" + this.toDate+"'";
    if (this.selectedEmployeeID != -1) {
      query += ` AND AssignedToEmployeeID=${this.selectedEmployeeID}`;
    } else {
      const ids = this.EmployeeNameList.map(e => e.EmployeeID).join(',');
      query += ` AND EmployeeID IN (${ids})`;
    }
    this.api.postUrlData("WeeklyPendingReportSelectallByQuery?Query=" + query, null).subscribe(
      (data: any) => {
        this.weekilyPendigReportData = data.WeeklyPendingReportList || [];
        this.hasLoaded = true;
        this.isLoading = false;
      },
      (error) => {
        console.error('Failed to load weekly pending report:', error);
        this.weekilyPendigReportData = [];
        this.hasLoaded = true;
        this.isLoading = false;
        this.dateRangeError = 'Failed to load report. Please try again.';
      }
    );
  }


  UserRoleData() {
    this.api.postUrlData("UserRoleSelectAllByOrganizationID?OrganizationID=" + this.globalOrg.organizationID, null).
      subscribe((data: any) => {
        this.UserRoleNameList = data.UserRoleList;
        this.loadAllSupportAgents(this.selectedUserRoleID);
      });
  }

  loadAllSupportAgents(selectedUserRoleID: any) {
    let query = `OrganizationID=${this.globalOrg.organizationID} and IsSupportAgent=1 and IsActive=1`;
    if (selectedUserRoleID != -1) {
      query += ` and UserRoleID=` + selectedUserRoleID;
    }
    this.api.postUrlData(
      `EmployeeSelectAllByQuery?Query=` + query,
      null
    ).subscribe((data: any) => {
      this.EmployeeNameList = (data.EmployeeList || []).sort((a: any, b: any) =>
        (a.FullName || '').localeCompare(b.FullName || '')
      );
      this.FilteredEmployeeList = [...this.EmployeeNameList];
    });
  }
}
