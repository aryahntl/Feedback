import { Component, OnInit, ViewChild } from '@angular/core';
import { WindowComponent } from 'smart-webcomponents-angular/window';

@Component({
  selector: 'app-anylatics',
  templateUrl: './anylatics.component.html',
  styleUrls: ['./anylatics.component.css']
})
export class AnylaticsComponent implements OnInit {



  selectedReport: any = 'employeeTicketSummary';



  reports = [
    { key: 'employeeTicketSummary', label: 'Ticket Summary' },
    { key: 'weeklyPendingReport', label: 'Weekply Pending Ticket Summary' },
    { key: 'Agent', label: 'Agent Performance Reports' },
    { key: 'Resolution', label: 'Create Resolution & Response Time Reports' },
    { key: 'Tcreation', label: 'Tickets Creation & Assignment Report' },
    { key: 'supportOV', label: 'Support Overview' },
    { key: 'unresolve', label: 'Unresolved Ticket' },
    { key: 'backlog', label: 'Backlog Ticket' },
    { key: 'slaReport', label: 'SLA Report' }
    
  ];
  constructor() { }

  ngOnInit() {
  }

  openReport(menu:any) {
    this.selectedReport = menu;
  }

  getReportTitle(reportKey: string): string {
    const report = this.reports.find((r) => r.key === reportKey);
    return report ? report.label : '';
  }


}
