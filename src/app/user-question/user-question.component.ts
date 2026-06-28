import { Component, OnInit } from '@angular/core';
import { UserQuestionService } from '../service/user-question.service';
import { environment } from 'src/environments/environment';


@Component({
  selector: 'app-user-question',
  templateUrl: './user-question.component.html',
  styleUrls: ['./user-question.component.css']
})
export class UserQuestionComponent implements OnInit {

  apiBaseUrl = environment.apiUrl;

  tenantID: number = 1;

  question: any;

  questionList: any[] = [];

  selectedQuestion: any = {};

  isPopupOpen = false;

  popupMode = '';

  constructor(
    private userQuestionService: UserQuestionService
  ) { }

  ngOnInit() {
    this.getQuestion();
  }

  getQuestion() {
    this.userQuestionService.UserQuestionSelectAll(this.tenantID)
      .subscribe((res: any) => {
        this.questionList = res.UserQuestionList;
        // console.log(this.questionList);
      });
  }

  editQuestion(UserQuestionID: number) {
    this.isPopupOpen = true;
    this.popupMode = 'Edit';

    this.userQuestionService.UserQuestionSelect(UserQuestionID, this.tenantID)
      .subscribe((res: any) => {
        this.question = res.UserQuestionList[0];
        // console.log(this.question);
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
      surveyQuestion: '',
      inputType: '',
      listofDropValues: '',
      tenantID: this.tenantID,
      updatedByUser: 'admin',
      DateAdded: new Date(),
      DateModified: new Date()


    };

    this.isPopupOpen = true;

    this.popupMode = 'Add';




    // console.log('added');
  }

  saveQuestion() {

    if (this.popupMode === 'Add') {
      this.userQuestionService.UserQuestionInsert(this.question)
        .subscribe((res: any) => {
          // console.log(res);
          this.popupClose();
        })

    } else {

      const body={
        ...this.question,
        DateModified:new Date(),
        UpdatedByUser: "Himanshu"
      }

      this.userQuestionService.UserQuestionUpdate(body)
        .subscribe((res: any) => {
          // console.log(this.question);
          this.popupClose();
        }
        );
    }

  }



  UserQuestionDelete(userQuestionID: number) {
    this.userQuestionService.UserQuestionDelete(userQuestionID, this.tenantID)
      .subscribe((res: any) => {
        this.question = res.UserQuestionList;
        console.log('deleted:', res);
        this.getQuestion();
      })
  }

}
