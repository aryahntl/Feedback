import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Api, keys } from '../services/api';
import { BreadcrumbService } from '../breadcrum/breadcrumbService';
import { GridComponent, GridColumn, DataAdapter, Smart } from 'smart-webcomponents-angular/grid';
declare var $: any;

@Component({
  selector: 'app-feedback-response',
  templateUrl: './feedback-response.component.html',
  styleUrls: ['./feedback-response.component.css']
})
export class FeedbackResponseComponent implements OnInit {
  @ViewChild("grid", { read: GridComponent, static: false }) grid!: GridComponent;
  @ViewChild('feedbackResponseForm', { static: false }) feedbackResponseForm: any;

  feedbackId: string;
  //productRating: number = 3;
  feedBackList: any[] = [];
  query: string = '';
  feedbackDetails: any[] = [];
  dataSource: any[] = [];
  responseList: any[] = [];
  ratingListing: any[] = [];
  responsedata: any = this.getInitialResponsedata();
  UserInfoID = localStorage.getItem('UserInfoID');
  OrganizationLists: any[] = [];
  EmpName='';
  ratingShow: string = 'Summary for Rating';
  totalCount: number =0;
  isActive = false;
  AllFeedbackDetail: any[] = [];

  //EmployeeID: number;
  //isSubmitted: boolean = false;



  constructor(private active: ActivatedRoute, private api: Api, private breadcrumbService: BreadcrumbService, private router: Router) { }

  ngOnInit(): void {
    this.active.paramMap.subscribe(params => {
      this.feedbackId = params.get('id')!;


    });
    this.loadData();
  }

 

  getAllCountRating() {
    
  }

  loadData(): void {
   
    this.getFeedBackById();
    this.getAllFeedBackResponse();
    this.generateRatingList();
  }

  formatName(fullName: string): string {
    const parts = fullName.trim().split(" ");
    const firstName = parts[0];
    const lastName = parts[1] ? parts[1] : '';
    const firstInitial = firstName.charAt(0).toUpperCase();
    const lastInitial = lastName ? lastName.charAt(0).toUpperCase() : '';
    return firstInitial + (lastInitial ? " " + lastInitial : '');
  }

  getAllFeedBackResponse(): void {
    this.api.postUrlData(`FeedbackResponseSelectAllByQuery?Query=FeedbackFromID=${this.feedbackId}&OrderByColumns=Name`, null)
      .subscribe(result => {
        this.feedbackDetails = result.FeedbackResponseList;
        this.totalCount = result.FeedbackResponseList.length;
        if (this.feedbackDetails.length > 0) {
          this.countRatings();
        }
      });
  }

  filterData(data: { Rating: number, isActive: boolean }): void {
    data.isActive = true;

    this.ratingListing.forEach((rating) => {
      if (rating !== data) {
        rating.isActive = false;
      }
    });
    if (this.responseList.length > 0) {
      this.responseList = [];

    }
    this.responseList = this.feedbackDetails.filter(feedback => feedback.Rating === data.Rating);
    this.ratingShow = ` Showing Details of  ${data.Rating} star Rating for ${this.EmpName}`
    let reponsedata = this.responseList.map((listItem) => ({
      ...listItem,
      eventDetails: this.responsedata.eventDetails

    }));

    this.responseList=  reponsedata.sort((a: any, b: any) => new Date(b.DateAdded).getTime() - new Date(a.DateAdded).getTime())
   

  }


  listAllResponse() {
    this.isActive = false;
    this.ratingShow = ` Showing All  Ratings (${this.totalCount})`
    let reponsedata = this.feedbackDetails;


    this.responseList = this.feedbackDetails.sort((a: any, b: any) => new Date(b.DateAdded).getTime() - new Date(a.DateAdded).getTime())

     
  }
  countRatings(): void {
    if (this.feedbackDetails.length > 0) {
      const ratingCounts = this.feedbackDetails.reduce((acc, feedback) => {
        acc[feedback.Rating] = (acc[feedback.Rating] || 0) + 1;
        return acc;
      }, {});

      this.ratingListing = this.ratingListing.map(ratingItem => ({
        ...ratingItem,
        count: ratingCounts[ratingItem.Rating] || 0
      }));



    }
  }

  generateRatingList(): void {
    this.ratingListing = [];
    for (let i = 5; i >= 0; i--) {
      this.ratingListing.push({
        Rating: i,
        message: `${i} Star Rating `,
        count: 0,
        isActive: false
      });
    }
  }
  getEmployeeNameByEmployeeId(emp) {
   
    this.api.postUrlData('EmployeeSelect?EmployeeID=' + emp, null).subscribe((data) => {
      if (data.EmployeeList) {
        this.EmpName = data.EmployeeList[0].FullName;
      }
    })
  }

  getFeedBackById(): void {
    this.query = `FeedbackFormID=${this.feedbackId}`;
    this.api.postUrlData(`FeedbackFormSelect?${this.query}`, null).subscribe(result => {
      this.feedBackList = result.FeedbackFormList;
      if (this.feedBackList.length > 0) {
        let [{ EventDatenDetail, EmployeeID }] = this.feedBackList;
        this.getEmployeeNameByEmployeeId(EmployeeID);
        //this.EmployeeID = EmployeeID;
        this.responsedata.EventDatenDetail = EventDatenDetail;
        const splitted = EventDatenDetail.split(' ');
        this.responsedata.eventDetails = splitted.slice(0, -1).join(' ');
        this.responsedata.eventDate = splitted.pop()!;
      }
    });
  }

  //setDataTogrid(): void {
  //  console.log(this.responseList);
  //  this.grid.dataSource = new Smart.DataAdapter({
  //    dataSource: this.responseList,
  //    dataFields: this.dataFields
  //  });
  //}

  gotoPage(pageName) {
    var count = this.breadcrumbService.getIndexBreadcrumbs();
    this.api.setbreadCrumb(count + 1, 'Missing breadcrumb ', '/feedback-response', this.responsedata.FeedbackResponseID );
    this.router.navigate(['/' + pageName]);
  }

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
      UpdatedByUser: localStorage.getItem(keys.updatedByUser),
      eventDetails: '',
      eventDate: '',
      FeedbackFromID: Number(this.feedbackId),
      FeedbackResponseID: null,
    };
  }
}
