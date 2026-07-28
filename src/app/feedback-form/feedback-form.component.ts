import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Api } from '../services/api';

@Component({
  selector: 'app-feedback-form',
  templateUrl: './feedback-form.component.html',
  styleUrls: ['./feedback-form.component.css']
})
export class FeedbackFormComponent implements OnInit {
  isSubmitted: boolean = false
  feedbackId: any;
  query: any;
  EmployeeName: string;
  OrganisationID: number;
  feedBackList: any;
  responsedata = this.getInitialResponsedata();
  isError: boolean = false;
  isFeedBackForm = true;
  AllFeedbackForm: any[] = [];
  constructor(private active: ActivatedRoute, private router: Router, private api: Api) { }



  private getInitialResponsedata() {
    return {
      Name: '',
      Email: '',
      Phone: '',
      Organization: '',
      EventDatenDetail: '',
      UserComment: '',
      Rating: 0,
      DateAdded: new Date(),
      DateModified: new Date(),
      UpdatedByUser: 'ConnectIcon',
      eventDetails: '',
      eventDate: '',
      FeedbackFromID: Number(this.feedbackId),

    };
  }

  resetFeedbackForm() {
    this.responsedata = this.getInitialResponsedata();
  }


  //ngOnDestroy(): void {
  //  console.log('Component destroyed. Clearing localStorage...');
  //  localStorage.removeItem('isFeedBackForm');
  //}
  ngOnInit() {
    //this.router.events.subscribe((event) => {
    //  if (event instanceof NavigationEnd) {
    //    // Get the current route
    //    const url = this.router.url;

    //    const match = url.match(/^\/FeedbackForm\/\d+$/); 
    //    if (match) {
    //      console.log('Route matched. Adding key to localStorage...');
    //     localStorage.setItem('isFeedBackForm', JSON.stringify(this.isFeedBackForm));

    //    }
    //  }
    //});
    //this.router.events.subscribe((event) => {
    //  if (event instanceof NavigationStart) {

    //    localStorage.removeItem('isFeedBackForm');
    //  }
    //});


    this.active.paramMap.subscribe((params) => {
      this.feedbackId = atob(params.get('id'));

      this.responsedata.FeedbackFromID = this.feedbackId;
    });
    // console.log("feedbackId =", this.feedbackId);
    // console.log("FeedbackFromID =", this.responsedata.FeedbackFromID);
    this.getAllFeedBackDetails();

  }
  getEmpName(employeeId) {
    if (employeeId > 0) {
      this.api.postUrlData(`EmployeeSelect?EmployeeID=${employeeId}`, null).subscribe((result) => {
        // console.log(result);
        if (result) {
          this.EmployeeName = result.EmployeeList[0].FullName;
          this.OrganisationID = result.OrganizationID;
        }
      });
    } else {
      this.isError = true;
      console.error('EmployeeID is undefined or null.');
    }

  }

  getAllFeedBackDetails() {
    this.api.postUrlData(`FeedbackFormSelectAllByQuery?Query=FeedbackFormID=${Number(this.responsedata.FeedbackFromID)}&OrderByColumns=FeedbackFormID`, null).subscribe((result) => {
      if (result.FeedbackFormList.length > 0) {
        this.AllFeedbackForm = result.FeedbackFormList;
        const exists = result.FeedbackFormList.some(res => {
          // console.log(res.FeedbackFormID, this.responsedata.FeedbackFromID);
          return res.FeedbackFormID == Number(this.responsedata.FeedbackFromID);
        });
        if (!exists) {

          this.isError = true;
          return;
        } else {
          this.getFeedBackById();
        }
      } else {
        this.isError = true;
        console.log('FeedbackResponseList is empty or not available.');
      }
      // console.log(result.FeedbackFormList);
      // console.log(this.responsedata.FeedbackFromID);
    });

  }


  getFeedBackById() {
    this.query = 'FeedbackFormID=' + this.feedbackId;

    const formlist = this.AllFeedbackForm.find((feedbackForm) => Number(feedbackForm.FeedbackFormID) == Number(this.feedbackId));

    this.feedBackList = formlist;
    //this.api.postUrlData('FeedbackFormSelect?' + this.query, null).subscribe((result) => {

    //this.feedBackList = result.FeedbackFormList;

    this.getEmpName(this.feedBackList.EmployeeID)
    if (this.feedBackList) {
      let EventDatenDetail = this.feedBackList.EventDatenDetail;

      this.responsedata.EventDatenDetail = EventDatenDetail;
      let splitted = EventDatenDetail.split(' ');
      this.responsedata.eventDetails = splitted.slice(0, splitted.length - 1).join(' ');
      this.responsedata.eventDate = splitted.pop();

    }

    //})
  }


  saveResponse(data) {
    this.api.postUrlData('FeedbackResponseInsert', JSON.stringify(this.responsedata)).subscribe((result) => {
      if (result) {
        this.isSubmitted = true;
        if (result.FeedbackResponseID > 0) {
          if (this.responsedata.Rating < 3) {
            var body = {
              'name': this.responsedata.Name,
              'email': this.responsedata.Email ? this.responsedata.Email : '',
              'subject': this.responsedata.eventDetails,
              'description': this.responsedata.UserComment,
              'organizationID': this.OrganisationID,
              'UpdatedByUser': 'System Generated',
              DateAdded: new Date(),
              DateModified: new Date()
            }

            this.api.postUrlData('TicketInsert', JSON.stringify(body)).subscribe((data) => {
            })

          }

        }
      }

    },
    )

  }

}
