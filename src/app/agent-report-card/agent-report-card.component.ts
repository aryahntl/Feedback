import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Api, OperationType, keys, Tables } from '../services/api';
import { GlobalSelectedOrg, OrganizationService } from '../services/organization.service';

@Component({
  selector: 'app-agent-report-card',
  templateUrl: './agent-report-card.component.html',
  styleUrls: ['./agent-report-card.component.css']
})
export class AgentReportCardComponent implements OnInit {

  constructor(
    private route: ActivatedRoute, private router: Router, private api: Api,
    private datePipe: DatePipe, private cdr: ChangeDetectorRef) {

  }
  TicketArray: any;
  ngOnInit() {
    this.FillTicketCard()
  }

  agents = [
    { name: '---', ticketsAssigned: 4, ticketsResolved: 882, ticketsReopened: 21, ticketsReassigned: 4, privateNotes: 31, responses: 2 },
    { name: 'Himanshu Arya', ticketsAssigned: 40, ticketsResolved: 27, ticketsReopened: 3, ticketsReassigned: 9, privateNotes: 80, responses: 34 },
    { name: 'Mansi Kheni', ticketsAssigned: 107, ticketsResolved: 76, ticketsReopened: 25, ticketsReassigned: 20, privateNotes: 34, responses: 80 },
    { name: 'Mansi Thakur', ticketsAssigned: 76, ticketsResolved: 55, ticketsReopened: 17, ticketsReassigned: 19, privateNotes: 53, responses: 123 },
    { name: 'Pankaj Pandey', ticketsAssigned: 67, ticketsResolved: 52, ticketsReopened: 12, ticketsReassigned: 22, privateNotes: 68, responses: 58 }
  ];

 /* FillTicketCard() {
    let query = " OrganizationID=" + localStorage.getItem('currentOrgID');
    this.api.postUrlData("TicketSelectAllByQuery?Query=" + query, null).subscribe((data: any) => {
      this.TicketArray = data.TicketList;
    
    })
  }*/

  FillTicketCard() {
    // let query = "OrganizationID=" + localStorage.getItem('currentOrgID') ;
    let query = "OrganizationID=" + 4022 + "&OrderByColumns=Name" ;
    this.api.postUrlData("TicketSelectAllByQuery?Query=" + query, null).subscribe((data: any) => {
      this.TicketArray = data.TicketList;

     
      const uniqueTickets = new Map<string, any>();

      this.TicketArray.forEach((ticket: any) => {
        if (!uniqueTickets.has(ticket.Email)) {
        
          uniqueTickets.set(ticket.Email, {
            ...ticket,
            IsClosedTrue: 0,
            IsClosedFalse: 0,
            IsResolvedTrue: 0,
            IsResolvedFalse: 0,
            FirstResponseDueTrue: 0,
            FirstResponseDueFalse: 0,
            TotalTickets: 0,
         
            ticketsAssigned: 0,
            ticketsResolved: 0,
            ticketsReopened: 0,
            ticketsReassigned: 0,
            privateNotes: 0,
            responses: 0
          });
        }

        const currentTicket = uniqueTickets.get(ticket.Email);

        if (ticket.IsClosed === true) {
          currentTicket.IsClosedTrue++;
        } else if (ticket.IsClosed === false) {
          currentTicket.IsClosedFalse++;
        }

        if (ticket.IsResolved === true) {
          currentTicket.IsResolvedTrue++;
        } else if (ticket.IsResolved === false) {
          currentTicket.IsResolvedFalse++;
        }

        if (ticket.FirstResponseDue === true) {
          currentTicket.FirstResponseDueTrue++;
        } else if (ticket.FirstResponseDue === false) {
          currentTicket.FirstResponseDueFalse++;
        }

        currentTicket.TotalTickets++;

   
        currentTicket.ticketsAssigned++;
        if (ticket.IsResolved) {
          currentTicket.ticketsResolved++;
        }
        if (ticket.IsClosed === false) {
          currentTicket.ticketsReopened = 0;
        }
        if (ticket.IsResolved === false) {
          currentTicket.ticketsReassigned = 0;
        }
    
        currentTicket.privateNotes++;
        currentTicket.responses =0; 
      });

  
      this.agents = Array.from(uniqueTickets.values());

  
      console.log("agents:", this.agents);
    });
  }



}
