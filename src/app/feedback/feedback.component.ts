/*
 * Author: Priyanshu Kumar
 * Created Date: 17 Jan 2025
 * Modified Date: [25 Feb 2025]
 *
 * Purpose:
 * - This module creates  for take feedbacks for specific event via QR code or link which is simply available on Feedback invitation List,
 *   
 *
 * Description:
 * - WE can also check the feedback summary Report and Feedback Details it means what feedback is given by which Person and we can also find
 *   the total Rating given to the particular Employee
 *
 * Usage:
 * - Call `getFeedbackEmployeeDropDOwn()` to get Employee Data according to Organsation .
 * - Use `getAllFeedbackForm()  and getAllFeedbackResponse()` to get All the feedback Form and Feedback Details list.
 * - Use `getEmployeeRatingsWithNames()` to get rating count as well as employee Name.
 * - "toggleReport()" is used to set the data into the smart grid template
 *


 * Dependencies:
 * - Requires a database connection for retrieving feedback list, employee Data.
 
 *
 * Version History:
 * - Version 1.0 - Initial release (23 Jan 2025)

 */





import { Component, Inject, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Api, keys } from '../services/api';
import { BreadcrumbService } from '../breadcrum/breadcrumbService';
import html2canvas from 'html2canvas';
import { GlobalSelectedOrg, OrganizationService } from '../services/organization.service';
import { Router, ActivatedRoute } from '@angular/router';
import { GridColumn, GridComponent } from 'smart-webcomponents-angular/grid';
import { WindowComponent } from 'smart-webcomponents-angular/window';
import { NgxMasonryComponent, NgxMasonryOptions } from 'ngx-masonry';

declare var $: any;

@Component({
  selector: 'app-feedback',
  templateUrl: './feedback.component.html',
  styleUrls: ['./feedback.component.css']
})
export class FeedbackComponent implements OnInit {
  @ViewChild('feedbackForm', { static: false }) feedbackForm: any;
  @ViewChild('grid', { static: false }) grid: any;
  @ViewChild('commentWindow', { read: WindowComponent, static: false }) commentWindow!: WindowComponent;
  @ViewChild('window', { read: WindowComponent, static: false }) smartwindow!: WindowComponent;

  @ViewChild(NgxMasonryComponent, { static: false }) masonry: NgxMasonryComponent;

  public masonryOptions: NgxMasonryOptions = {
    transitionDuration: '0.3s',
    gutter: 20,
    fitWidth: true
  };

  textBelowQRCode: string = '';
  isSubmitted: boolean = false;
  isError: boolean = false;
  isAdminUser = localStorage.getItem('IsAdminUser');
  allFeedBackDetails = [];
  AllFeedbackDetail: any[] = []
  OrganizationID = 4022 || localStorage.getItem('currentOrgID');
  EmployeeList: any[] = [];
  query: any;
  isUpdate: boolean = false;
  feedbackData = this.getInitialFeedbackData();
  EmployeeName: string;
  baseUrl: string;
  selectedEmployeeId: string = localStorage.getItem('FeedbackEmployee') ? localStorage.getItem('FeedbackEmployee') : localStorage.getItem('EmployeeID');
  showPosPage: boolean = false;
  globalOrg: GlobalSelectedOrg;
  showRating: boolean = false;
  disableFetchReport: boolean = false;
  invitation: boolean = false;
  allFeedbackList: any = [] = [];
  AllEmpCount: any[] = []
  dataSource: any[] = [];
  AllEmployee: any[] = [];
  commentHistory: any[] = [];
  isWindowOpen = false;
  selectedCustomerName: string = '';
  selectedCommentHistory: any[] = [];
  dateError: string = '';
  RecordStatus = {
    Message: ''
  }
  selectedFeedbackFromID: any;
  feedbackFromID: any;
  toggleReport() {

    const data = this.getEmployeeRatingsWithNames(this.allFeedbackList, this.AllFeedbackDetail, this.filterReport.EmployeeID);

    this.dataSource = data.map(item => ({
      fullName: item.fullName,
      feedbackResponse: JSON.stringify(item.feedbackResponse),
      rating5: item.rating["5"],
      rating4: item.rating["4"],
      rating3: item.rating["3"],
      rating2: item.rating["2"],
      rating1: item.rating["1"],
      total: item.rating["total"]
    }));

    //this.Grid2Events();

  }

  onDateChange() {
    if (this.filterReport.fromDate > this.filterReport.toDate) {
      this.dateError = "From Date cannot be greater than To Date!";
      this.disableFetchReport = true;
    } else {
      this.dateError = "";
      this.disableFetchReport = false;
    }
  }

  appearance = {
    showRowHeaderNumber: true
  }

  sorting = {
    enabled: true,
    sortMode: 'one'
  }

  filtering = {
    enabled: true
  }

  dataFields = [
    { name: 'fullName', dataType: 'string' },
    { name: 'feedbackResponse', dataType: 'string' },
    { name: 'rating5', dataType: 'number' },
    { name: 'rating4', dataType: 'number' },
    { name: 'rating3', dataType: 'number' },
    { name: 'rating2', dataType: 'number' },
    { name: 'rating1', dataType: 'number' },
    { name: 'total', dataType: 'number' }
  ];

  columns = [
    { label: 'Employee Name', dataField: 'fullName', dataType: 'string' },
    { label: '1 Star', dataField: 'rating1', dataType: 'number' },
    { label: '2 Star', dataField: 'rating2', dataType: 'number' },
    { label: '3 Star', dataField: 'rating3', dataType: 'number' },
    { label: '4 Star', dataField: 'rating4', dataType: 'number' },
    { label: '5 Star', dataField: 'rating5', dataType: 'number' },
    { label: 'Total', dataField: 'total', dataType: 'number' }
  ];

  constructor(private api: Api, @Inject('BASE_URL') baseUrl: string, private orgService: OrganizationService, private breadcrumbService: BreadcrumbService, private router: Router) {
    this.baseUrl = baseUrl;
    this.orgService.currentOrg.subscribe(org => this.globalOrg = org);
  }

  //getCurrentDate(): string {
  //  let today = new Date();
  //  let year = today.getFullYear();
  //  let month = (today.getMonth() + 1).toString().padStart(2, '0');
  //  let date = today.getDate().toString().padStart(2, '0');
  //  return `${year}-${month}-${date}`;
  //}

  onRowClick(event: any) {

    const rowIndex = event.detail.id;
    if (rowIndex !== undefined) {
      const selectedRowData = this.dataSource[rowIndex];

      const feedbackResponse = selectedRowData.feedbackResponse;
      this.commentHistory = JSON.parse(feedbackResponse);

    }
    this.isWindowOpen = true; // Open the smart window
    this.commentWindow.open();
  }



  showPreviousWorkStatus() {
    console.log('Previous status clicked');
  }

  showNextWorkStatus() {
    console.log('Next status clicked');
  }


  loadSubmit() {

    setTimeout(() => {
      this.closeModal();
    }, 2000);
  }



  gotoDashboard() {
    this.showPosPage = false;
    this.invitation = false;
    this.showRating = false;
  }
  updateShowPosPage(value: boolean) {

    this.showPosPage = false;
    this.invitation = false;
    this.showRating = false;

  }
  openFeedbackInvitation() {

    let count = this.breadcrumbService.getIndexBreadcrumbs();

    // Add Dashboard only once
    if (count === 0) {
      this.api.setbreadCrumb(
        1,
        'Feedback Dashboard',
        'feedbackform',
        1
      );
      count = this.breadcrumbService.getIndexBreadcrumbs();
    }

    this.showPosPage = true;
    this.invitation = true;
    this.showRating = false;
  }

  openSummaryReport() {
    var count = this.breadcrumbService.getIndexBreadcrumbs();
    this.api.setbreadCrumb(count + 1, 'Feedback Dashboard', '/feedbackform', 1);
    count = this.breadcrumbService.getIndexBreadcrumbs();
    //this.toggleReport();
    this.showPosPage = true;
    this.showRating = true;

  }

  openRecognition() {
    var count = this.breadcrumbService.getIndexBreadcrumbs();
    this.api.setbreadCrumb(count + 1, 'Feedback Dashboard', '/feedbackform', 1);
    count = this.breadcrumbService.getIndexBreadcrumbs();
    this.router.navigate(['customrecognition']);
  }

  openRecognitionReport() {
    var count = this.breadcrumbService.getIndexBreadcrumbs();
    this.api.setbreadCrumb(count + 1, 'Feedback Dashboard', '/feedbackform', 1);
    count = this.breadcrumbService.getIndexBreadcrumbs();
    this.router.navigate(['customrecognitionreport']);
  }

  openUserQuestionForm() {
    var count = this.breadcrumbService.getIndexBreadcrumbs();
    this.api.setbreadCrumb(count + 1, 'Feedback Dashboard', '/feedbackform', 1);
    count = this.breadcrumbService.getIndexBreadcrumbs();
    this.router.navigate(['userquestion']);
  }

  ngOnInit() {

    this.feedbackData.EmployeeID = this.selectedEmployeeId;
    this.loadDetail();
    this.orgService.currentOrg.subscribe(org => {
      if (org) {
        this.OrganizationID = org.organizationID;
        this.employeeDropDown();
      }
    }, error => {
      console.error('Error in subscription:', error);
    });

    const nav = history.state;

    if (nav && nav.from === 'FeedbackInvitation') {

      this.showPosPage = true;
      this.invitation = true;
      this.showRating = false;
    }
  }


  loadDetail() {
    this.getAllFeedbackResponse();
    this.getAllFeedbackForm();
    this.seperateEventDetails();

  }



  copyLink(text, feedback) {
    navigator.clipboard.writeText(text).then(
      () => {
        feedback.linkCopied = true;
        setTimeout(() => {
          feedback.linkCopied = false;
        }, 2000);
      },
      (err) => {
        console.error('Failed to copy: ', err);
      }
    );
  }

  downloadQRCodeWithText(feedback) {
    const qrContainer = document.querySelector(`#qr-code-container-${feedback.FeedbackFormID}`) as HTMLElement; // Use unique ID
    if (qrContainer) {
      setTimeout(() => {
        html2canvas(qrContainer, {
          useCORS: true, // Handle cross-origin
          scale: 2, // High quality
        }).then((canvas) => {
          const link = document.createElement('a');
          link.href = canvas.toDataURL('image/png');
          link.download = `${feedback.eventDetails}_QRCode.png`; // Dynamic file name
          link.click();
        });
      }, 100);
    }
  }

  private getInitialFeedbackData() {

    return {
      EmployeeID: this.selectedEmployeeId,
      Signature: '',
      eventDetails: '',
      RelatedTo: '',
      eventDate: '',
      EventDatenDetail: '',
      DateAdded: new Date(),
      DateModified: new Date(),
      UpdatedByUser: localStorage.getItem(keys.updatedByUser),
      QRLink: '',
      FeedbackFormID: null,

    };
  }


  EmployeeDetails(EmployeeID: string): Promise<any> {
    return new Promise((resolve, reject) => {

      const employee = this.AllEmployee.find((emp) => emp.EmployeeID == EmployeeID);
      if (employee) {
        resolve(employee.FullName);
      } else {
        console.error(`No employee found for EmployeeID: ${EmployeeID}`);
        reject(`No employee found for EmployeeID: ${EmployeeID}`);
      }

    });
  }


  //function for search
  filterData(data) {

    if ((data.search.length == 0 || data.search == '' || !data.search) && this.allFeedBackDetails.length == 0) {

      this.getFeedbackEmployeeDropDOwn();
      return;
    }
    this.query = "FeedbackFormID=" + Number(data.search);
    this.api.postUrlData(`FeedbackFormSelectAllByQuery?Query=${this.query}&OrderByColumns=Signature`, null).subscribe((result) => {
      this.allFeedBackDetails = result.FeedbackFormList;
      this.seperateEventDetails();
      this.allFeedBackDetails = this.allFeedBackDetails.map(ratingItem => ({
        ...ratingItem,
        textBelowQRCode: `Give feedback to ${this.EmployeeName} ${ratingItem.eventDetails ? `for` + ratingItem.eventDetails : ''} `,
        linkCopied: false
      }));
    })
  }



  seperateEventDetails() {
    if (this.allFeedBackDetails.length > 0) {
      this.allFeedBackDetails.forEach(feedback => {
        if (feedback.EventDatenDetail && typeof feedback.EventDatenDetail === 'string') {
          const combinedString = feedback.EventDatenDetail.trim();

          // Regular expression to match dd-mm-yyyy or yyyy-mm-dd date formats at the end of the string
          const dateRegex = /(\d{2}-\d{2}-\d{4}|\d{4}-\d{2}-\d{2})$/;

          // Find the last space before the date format
          const match = combinedString.match(dateRegex);

          if (match) {
            // Separate eventDetails (everything before the matched date) and eventDate (matched date)
            feedback.eventDetails = combinedString.slice(0, match.index).trim();
            feedback.eventDate = match[0]; // The matched date
          } else {
            // If no date is found after space, assign entire string to eventDetails and set eventDate to null
            feedback.eventDetails = combinedString;
            feedback.eventDate = null;
          }
        }
      });
    }
  }

  //for adding QR link 
  generateQRCode(feedback) {
    if (feedback.FeedbackFormID) {
      feedback.QRLink = `${this.baseUrl}feedbackForm/${feedback.FeedbackFormID}`
      this.api.postUrlData('FeedbackFormUpdate', JSON.stringify(feedback)).subscribe((result) => {
        if (result.FeedbackFormID > 0) {
          this.isSubmitted = true;
          this.getFeedbackEmployeeDropDOwn();
        }
      })
    }
  }

  openFeedbackQuestionPage(feedback: any) {

    this.router.navigate(
      ['/customfeedbackquestion', feedback.FeedbackFormID],
      {
        state: {
          from: 'FeedbackInvitation'
        }
      }
    );
  }

  loadFeedbackQuestion(FeedbackFormID: any) {

  }


  //for BreadcrumbComponent

  openFeedbackResponsePage(FeedbackFormID) {
    var count = this.breadcrumbService.getIndexBreadcrumbs();
    this.api.setbreadCrumb(count + 1, 'FeedbackList', '/feedbackform', 0);
    count = this.breadcrumbService.getIndexBreadcrumbs();
    this.router.navigate(['/feedbackResponse', FeedbackFormID]);
    this.showPosPage = true;
  }

  getAllFeedbackResponse() {
    this.api.postUrlData('FeedbackResponseSelectAll', null).subscribe((data) => {
      this.AllFeedbackDetail = data.FeedbackResponseList;
    })
  }

  getAllFeedbackForm() {
    this.api.postUrlData('FeedbackFormSelectAll', null).subscribe((data) => {
      if (data.FeedbackFormList) {
        this.allFeedbackList = data.FeedbackFormList;
      }
    })
  }
  filterReport = {

    fromDate: this.getOneMonthBeforeDate(),
    toDate: new Date().toISOString().split('T')[0],
    EmployeeID: null

  }

  getOneMonthBeforeDate(): string {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return date.toISOString().split('T')[0];
  }

  //Grid2Events() {
  //  console.log("Grid2Events Initialized");
  //  const that = this;
  //  if (that.grid) {
  //    this.grid.autoSizeRows();

  //    // ✅ Mouseover: Change row background color
  //    that.grid.nativeElement.addEventListener('mouseover', (event: MouseEvent) => {
  //      const targetCell = event.target as HTMLElement;
  //      if (targetCell && targetCell.closest('.smart-grid-cell')) {
  //        const row = that.grid.getRowByElement(targetCell);
  //        if (row) {
  //          that.grid.setRowStyle(row.id, { background: "lightblue" });
  //        }
  //      }
  //    });

  //    // ✅ Mouseout: Reset row background color
  //    that.grid.nativeElement.addEventListener('mouseout', (event: MouseEvent) => {
  //      const targetCell = event.target as HTMLElement;
  //      if (targetCell && targetCell.closest('.smart-grid-cell')) {
  //        const row = that.grid.getRowByElement(targetCell);
  //        if (row) {
  //          that.grid.setRowStyle(row.id, { background: "" });
  //        }
  //      }
  //    });
  //  }
  //}


  calculateEmployeeRatingCounts(FeedbackFormList, AllFeedbackDetail, employeeID = null) {
    const today = new Date().toISOString().split("T")[0];
    let { fromDate = "", toDate = "" } = this.filterReport;
    fromDate = fromDate.trim();
    toDate = toDate.trim() || today;
    const applyFilter = fromDate || toDate;

    const feedbackMap = new Map(FeedbackFormList.map(({ EmployeeID, FeedbackFormID }) => [FeedbackFormID, String(EmployeeID)]));

    let employeeRatings = {};

    AllFeedbackDetail.forEach(({ FeedbackFromID, DateAdded, Rating, FeedbackResponseID, Name, Email, UserComment, Organization, Phone }) => {
      const EmployeeID: any = feedbackMap.get(FeedbackFromID);
      if (!EmployeeID) return;
      if (employeeID && EmployeeID !== String(employeeID)) return;
      if (!DateAdded) return;

      const responseDate = new Date(DateAdded.split("T")[0]);
      const from = fromDate ? new Date(fromDate) : null;
      const to = toDate ? new Date(toDate) : new Date();

      if (applyFilter && (from && responseDate < from || to && responseDate > to)) return;
      if (Rating < 1 || Rating > 5) return;

      if (!employeeRatings[EmployeeID]) {
        employeeRatings[EmployeeID] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, total: 0, responses: [] };
      }

      const employeeData = employeeRatings[EmployeeID];
      employeeData[Rating]++;
      employeeData.total++;
      employeeData.responses.push({ FeedbackResponseID, Name, Email, comment: UserComment, organisation: Organization, rating: Rating, Phone, DateAdded });
    });


    return employeeID ? { [employeeID]: employeeRatings[employeeID] || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, total: 0, responses: [] } } : employeeRatings;
  }

  getEmployeeRatingsWithNames(FeedbackFormList, AllFeedbackDetail, empID) {

    const ratings = this.calculateEmployeeRatingCounts(FeedbackFormList, AllFeedbackDetail, empID);


    if (!this.AllEmployee || this.AllEmployee.length === 0) {
      console.error("AllEmployee list is empty or undefined");
      return [];
    }

    const employeeData = Object.keys(ratings).map(EmployeeID => {

      const employee = this.AllEmployee.find(emp => String(emp.EmployeeID) === String(EmployeeID));

      return {
        fullName: employee.FullName || '',
        rating: ratings[EmployeeID],
        feedbackResponse: ratings[EmployeeID].responses

      };
    });

    return employeeData;
  }




  resetFeedbackForm() {
    this.feedbackData = this.getInitialFeedbackData();
    const employeeID = this.selectedEmployeeId ? this.selectedEmployeeId : localStorage.getItem('EmployeeID');

    if (this.feedbackForm) {
      this.feedbackForm.resetForm({
        EmployeeID: employeeID,

      });
    }
    this.isUpdate = false;
  }



  EditFeedBack() {


    if (
      (this.feedbackData.QRLink === '' || this.feedbackData.QRLink === null) &&
      this.feedbackData.FeedbackFormID
    ) {
      this.feedbackData.QRLink = `${this.baseUrl}feedbackForm/${this.feedbackData.FeedbackFormID}`

    }

    if (this.feedbackData.eventDate || this.feedbackData.eventDetails) {
      this.feedbackData.EventDatenDetail = `${this.feedbackData.eventDetails} ${this.feedbackData.eventDate}`;
    }

    this.api.postUrlData('FeedbackFormUpdate', JSON.stringify(this.feedbackData)).subscribe((result) => {
      if (result.FeedbackFormID > 0) {
        this.isSubmitted = true;
        this.isUpdate = false;
        this.resetFeedbackForm();
        this.getFeedbackEmployeeDropDOwn();
        this.loadSubmit();
      }
    })
  }

  openModal(): void {
    this.isSubmitted = false;
    $('#dynamicModal').modal('show');
  }

  closeModal(): void {
    //if (this.isSubmitted) this.isSubmitted = false;
    if (this.isError) this.isError = true;
    this.resetFeedbackForm();
    this.feedbackData.Signature = this.EmployeeName;
    $('#dynamicModal').modal('hide');
  }

  //function call on submit buttons
  FeedbacSubmit() {

    this.isUpdate = false;
    const { eventDetails, eventDate } = this.feedbackData;
    if (eventDetails || eventDate) {
      this.feedbackData.EventDatenDetail = `${eventDetails || ''} ${eventDate || ''}`.trim();
    }
    if (this.feedbackData.FeedbackFormID == null) delete this.feedbackData.FeedbackFormID;
    this.api.postUrlData('FeedbackFormInsert', JSON.stringify(this.feedbackData)).subscribe(
      (result) => {
        if (result.FeedbackFormID > 0) {

          if (result.FeedbackFormID && this.feedbackData.UpdatedByUser) {
            this.feedbackData.QRLink = `${this.baseUrl}feedbackForm/${result.FeedbackFormID}`
            this.feedbackData.FeedbackFormID = result.FeedbackFormID;
            this.api.postUrlData('FeedbackFormUpdate', JSON.stringify(this.feedbackData)).subscribe((result) => {
              if (result.FeedbackFormID > 0) {
                this.isUpdate = false;

              }

            })
          }
          this.resetFeedbackForm();
          this.getFeedbackEmployeeDropDOwn();
          this.isSubmitted = true;
          this.loadSubmit();

        }
      },
      (error) => {
        this.isError = true;
        console.error('Error submitting feedback:', error);
      }
    );
  }

  employeeDropDown() {
    let query = "OrganizationID=" + 4022 + " and IsActive=1";
    this.api.postUrlData(`EmployeeSelectAllByQuery?Query=${query}&OrderByColumns=FullName`, null).subscribe((result) => {
      if (result.EmployeeList) {
        this.EmployeeList = result.EmployeeList;
        this.AllEmployee = result.EmployeeList;
      }
      console.log(this.EmployeeList);
      this.getFeedbackEmployeeDropDOwn();
    })
  }


  async getFeedbackEmployeeDropDOwn() {

    if (this.feedbackData.EmployeeID) {
      const employeeDetails = await this.EmployeeDetails(this.feedbackData.EmployeeID);
      this.EmployeeName = employeeDetails;
      this.feedbackData.Signature = this.EmployeeName;
      this.query = "EmployeeID=" + this.feedbackData.EmployeeID;
      this.selectedEmployeeId = this.feedbackData.EmployeeID;
      this.RecordStatus.Message = '';
      if (Number(this.selectedEmployeeId) > 0) {

        localStorage.setItem('FeedbackEmployee', this.selectedEmployeeId);
      }
      this.api.postUrlData(`FeedbackFormSelectAllByQuery?Query=${this.query}&OrderByColumns=Signature`, null).subscribe(
        async (result) => {
          if (Array.isArray(result.FeedbackFormList)) {
            this.allFeedBackDetails = result.FeedbackFormList;
            this.seperateEventDetails();
            const feedbackPromises = this.allFeedBackDetails.map(async (ratingItem) => {
              return {
                ...ratingItem,
                QRLink: `${this.baseUrl}feedbackForm/${btoa(ratingItem.FeedbackFormID)}`,
                textBelowQRCode: `Give feedback to ${employeeDetails} ${ratingItem.eventDetails ? `for ${ratingItem.eventDetails}` : ''}`,

              };
            });

            this.allFeedBackDetails = await Promise.all(feedbackPromises);
          }
        },
        (error) => {
          console.error('Error fetching feedback for selected employee:', error);
        }
      );
    }
  }


  searchData() {
    console.log(`searching`);

  }


  editOpen(data: any): void {
    this.isUpdate = true;
    this.feedbackData = {
      ...data,
      eventDetails: data.eventDetails || '',
      eventDate: data.eventDate || '',
      EventDatenDetail: `${data.eventDetails} ${data.eventDate}`,
      UpdatedByUser: localStorage.getItem(keys.updatedByUser)
    };
    this.openModal();
  }

  DeleteSelectedFeedBackForm(feedback: any) {
    this.api.postUrlData("FeedbackFormDelete?FeedbackFormID=" + feedback.FeedbackFormID, null)
      .subscribe({
        next: (data: any) => {
          if (data) {
            this.getFeedbackEmployeeDropDOwn();
            console.log('Feedback form deleted successfully', data);
          } else {
            console.warn('Delete API returned empty response');
          }
        },
        error: (error) => {
          this.RecordStatus.Message = 'System Error Occurred. Please Contact to Admininstrator!'
        }
      });
  }


}
