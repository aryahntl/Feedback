import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Api } from '../services/api';
import { GlobalSelectedOrg, OrganizationService } from '../services/organization.service';



@Component({
  selector: 'app-user-question',
  templateUrl: './user-question.component.html',
  styleUrls: ['./user-question.component.css']
})
export class UserQuestionComponent implements OnInit {

  apiBaseUrl = environment.apiUrl;
  nuVedantaURL = 'https://nu.vedantaerpserver.com';
  globalOrg: GlobalSelectedOrg;
  TenantList: any[] = [];

  question: any;

  questionList: any[] = [];

  selectedTenantID: number = 0;

  allQuestionList: any[] = [];

  isPopupOpen = false;

  popupMode = '';

  constructor(
    private api: Api,
    private OrgService: OrganizationService,
    private Http: HttpClient
  ) {

    this.OrgService.currentOrg.subscribe(item => this.globalOrg = item);
  }

  ngOnInit() {
    // this.getQuestion();
    this.tenantDropdown();
  }

  tenantDropdown() {
    this.Http.post<any[]>(`${this.nuVedantaURL}/GetAllTenantList`, null)
      .subscribe(
        (res: any) => {
          this.TenantList = res;
          this.getQuestion();
          // console.log(this.TenantList)
        },
        (err) => {
          console.log(err);
        }
      )
  }

  // tenantDropdown() {
  //   this.api.postUrlData(`TenantDropdown`, null)
  //     .subscribe((res: any) => {
  //       this.TenantList = res.TenantList;
  //       this.getQuestion();
  //       // console.log(this.TenantList);
  //     })
  // }


  getTenantName(tenantID: number): string {

    const tenant = this.TenantList.find(
      x => x.TenantID == tenantID
    );

    return tenant ? tenant.UserName : '-';

  }



  getQuestion() {

    this.api.postUrlData(
      `UserQuestionSelectAll`,
      //  `UserQuestionSelectAll?tenantID=${this.selectedTenantID}`,
      null
    ).subscribe((data: any) => {

      this.questionList = data.UserQuestionList;

    });

  }

  editQuestion(UserQuestionID: number) {
    this.isPopupOpen = true;
    this.popupMode = 'Edit';


    this.api.postUrlData(`UserQuestionSelect?UserQuestionID=${UserQuestionID}`, null)
      .subscribe((res: any) => {
        this.question = res.UserQuestionList[0];
        // console.log(this.question);
      });

  }

  filterByTenant() {

    this.getQuestion();

  }

  popupClose() {

    this.isPopupOpen = false;

    this.question = {};

    this.popupMode = '';
    this.getQuestion();

  }

  addQuestion() {

    this.question = {
      SurveyQuestion: '',
      InputType: '',
      ListofDropValues: '',
      TenantID: this.selectedTenantID,
      UpdatedByUser: 'admin',
      DateAdded: new Date(),
      DateModified: new Date()
    };

    this.isPopupOpen = true;

    this.popupMode = 'Add';




    // console.log('added');
  }

  saveQuestion() {

    if (this.popupMode === 'Add') {
      this.api.postUrlData(`UserQuestionInsert`, this.question)
        .subscribe((res: any) => {
          console.log(res);
          this.popupClose();
        }
        )

    } else {
      const body = {
        ...this.question,
        TenantID: Number(this.question.TenantID)
      }

      this.api.postUrlData(`UserQuestionUpdate`, body)
        .subscribe((res: any) => {
          // console.log(this.question);
          // console.log(body);
          this.popupClose();
        }
        );
    }

  }

  UserQuestionDelete(userQuestionID: number) {
    this.api.postUrlData(`UserQuestionDelete?userQuestionID=${userQuestionID}`, null)
      .subscribe((res: any) => {
        this.question = res.UserQuestionList;
        // console.log('deleted:', res);
        this.getQuestion();
      })
  }

}
