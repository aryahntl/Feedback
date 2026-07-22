import { Component, OnInit } from '@angular/core';
import { Api } from '../services/api';
import { GlobalSelectedOrg, OrganizationService } from '../services/organization.service';




@Component({
  selector: 'app-user-question',
  templateUrl: './user-question.component.html',
  styleUrls: ['./user-question.component.css']
})
export class UserQuestionComponent implements OnInit {

  globalOrg: GlobalSelectedOrg;
  OrgnizationList: any[] = [];
  brandList: any[] = [];
  productServiceList: any[] = [];

  question: any;

  questionList: any[] = [];

  selectedOrganizationID: number = 4022;
  selectedBrandID: number = 1008;
  selectedProductServiceID: number = 1004;

  OrderByColumns: string = 'DateModified';

  allQuestionList: any[] = [];

  isPopupOpen = false;

  popupMode = '';

  constructor(
    private api: Api,
    private OrgService: OrganizationService
  ) {

    this.OrgService.currentOrg.subscribe(item => this.globalOrg = item);
  }

  ngOnInit() {
    this.isPopupOpen = false;
    this.OrgnizationDropdown();
  }

  OrgnizationDropdown() {
   this.api.postUrlData(`OrganizationSelectAllByUserInfoID?userInfoID=${localStorage.getItem('UserInfoID')}`, null)
      .subscribe((res: any) => {
        this.OrgnizationList = res.OrganizationList;
        // this.getQuestion();
        // console.log(this.OrgnizationList);
      })
    this.BrandDropdown(this.selectedOrganizationID);
  }

  BrandDropdown(orgID: number, callback?: Function) {

    this.api.postUrlData(
      `BrandSelectAllByQuery?Query=OrganizationID=${orgID}&OrderByColumns=Name`,
      null
    ).subscribe(
      (res: any) => {
        this.brandList = res.BrandList;
        this.ProductDropdown();
      },
      err => {
        console.error(err);
      }
    );


  }


  getOrganizationName(organizationID: number): string {

    const org = this.OrgnizationList.find(
      x => x.OrganizationID == organizationID
    );

    return org ? org.Name : '-';
  }

  getProductName(productServiceID: number): string {

    const product = this.productServiceList.find(
      x => x.ProductServiceID == productServiceID
    );

    return product ? product.ProductServiceName : '-';
  }



  getQuestion() {

    this.api.postUrlData(
      // `UserQuestionSelectAll`, null
      `UserFeedbackQuestionSelectAllByQuery?Query=ProductServiceID=${this.selectedProductServiceID}&OrderByColumns=${this.OrderByColumns}`, null
    ).subscribe((data: any) => {

      this.questionList = data.UserQuestionList;
      //console.log(this.questionList);

    });

  }

  editQuestion(UserFeedbackQuestionID: number) {

    this.isPopupOpen = true;
    this.popupMode = 'Edit';

    this.api.postUrlData(
      `UserFeedbackQuestionSelect?UserFeedbackQuestionID=${UserFeedbackQuestionID}`,
      null
    ).subscribe((res: any) => {

      this.question = res.UserQuestionList[0];

      this.api.postUrlData(
        `ProductServiceSelectAllByQuery?Query=ProductServiceID=${this.question.ProductServiceID}&OrderByColumns=ProductServiceName`,
        null
      ).subscribe((productRes: any) => {

        const product = productRes.ProductServiceList.find(
          x => x.ProductServiceID == this.question.ProductServiceID
        );

        if (!product) {
          return;
        }

        // Don't overwrite OrganizationID
        this.question.BrandID = product.BrandID;

        this.BrandDropdown(this.question.OrganizationID, () => {

          this.question.BrandID = product.BrandID;

          this.ProductDropdown(product.BrandID);

        });

      });

    });

  }

  filterByOrganization() {

    this.selectedBrandID = 1008;
    this.selectedProductServiceID = 1004;

    this.productServiceList = [];

    this.BrandDropdown(this.selectedOrganizationID);

    // this.getQuestion();
  }

  filterByBrand() {

    this.ProductDropdown();

  }

  filterByProduct() {

    // this.getQuestion();

  }


  ProductDropdown(brandID?: number) {

    const id = brandID || this.selectedBrandID;

    this.api.postUrlData(
      `ProductServiceSelectAllByQuery?Query=BrandID=${id}&OrderByColumns=ProductServiceName`,
      null
    ).subscribe((res: any) => {

      this.productServiceList = res.ProductServiceList;

    });

  }

  popupClose() {

    this.isPopupOpen = false;

    this.question = {};

    this.popupMode = '';
    this.getQuestion();

  }

  addQuestion() {

    this.question = {
      OrganizationID: this.selectedOrganizationID,
      BrandID: this.selectedBrandID,
      ProductServiceID: this.selectedProductServiceID,
      SurveyQuestion: '',
      InputType: '',
      ListofDropValues: '',
      UpdatedByUser: 'Connect Icon',
      DateAdded: new Date(),
      DateModified: new Date()
    };

    this.isPopupOpen = true;
    this.popupMode = 'Add';
  }

  saveQuestion() {

    if (this.popupMode === 'Add') {
      this.api.postUrlData(`UserFeedbackQuestionInsert`, this.question)
        .subscribe((res: any) => {
          console.log(res);
          this.popupClose();
        }
        )

    } else {
      const body = {
        ...this.question,
        OrganizationID: Number(this.question.OrganizationID)
      }

      this.api.postUrlData(`UserFeedbackQuestionUpdate`, body)
        .subscribe((res: any) => {
          // console.log(this.question);
          // console.log(body);
          this.popupClose();
        }
        );
    }

  }

  UserQuestionDelete(UserFeedbackQuestionID: number) {
    this.api.postUrlData(`UserFeedbackQuestionDelete?UserFeedbackQuestionID=${UserFeedbackQuestionID}`, null)
      .subscribe((res: any) => {
        this.question = res.UserQuestionList;
        // console.log('deleted:', res);
        this.getQuestion();
      })
  }

}