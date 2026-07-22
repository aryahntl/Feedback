import { Component, OnInit, ChangeDetectorRef } from "@angular/core";
import { forkJoin } from "rxjs";
import { ActivatedRoute } from "@angular/router";
import { Api } from "../services/api";

@Component({
  selector: "app-feedback-page",
  templateUrl: "./feedback-page.component.html",
  styleUrls: ["./feedback-page.component.css"],
})
export class FeedbackPageComponent implements OnInit {
  constructor(
    private api: Api,
    private cd: ChangeDetectorRef,
    private route: ActivatedRoute,
  ) { }

  currentStep = 1;

  thankyouStatus = "";

  questions: any[] = [];

  answers: any = {};

  errors: any = {};

  feedbackId: any = "";

  userId: number = 0;
  schoolId: number = 0;
  tenantId: number = 0;
  roleId: number = 0;

  isLoading = false;

  errorMessage = "";

  form: any = {
    name: "",
    phone: "",
    email: "",
    role: "",
    organization: "",
  };

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.tenantId = Number(params.TenantID);
      this.schoolId = Number(params.SchoolID);
      this.userId = Number(params.userID);
      this.roleId = Number(params.RoleID); // if passed

      this.loadUserDetails();
    });
  }

  checkAlreadySubmitted() {
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const url =
      "UserFeedbackSelectByQuery" +
      "?TenantID=" +
      this.tenantId +
      "&SchoolID=" +
      this.schoolId +
      "&Query=UserID=" +
      this.userId +
      "%20AND%20CMonth=" +
      currentMonth +
      "%20AND%20CYear=" +
      currentYear;

    this.api.postUrlData(url, null).subscribe({
      next: (res: any) => {
        const list = res && res.UserFeedbackList ? res.UserFeedbackList : [];

        if (list.length > 0) {
          this.feedbackId = list[0].UserFeedbackID;
          this.currentStep = 3;
          this.thankyouStatus = "already";
        }
      },

      error: (err) => {
        console.log(err);
      },
    });
  }

  loadUserDetails() {
    const url =
      "FeedbackUserDetails" +
      "?TenantID=" +
      this.tenantId +
      "&SchoolID=" +
      this.schoolId +
      "&userID=" +
      this.userId;

    this.api.postUrlData(url, null).subscribe({
      next: (res: any) => {
        console.log("User Details:", res);

        if (!res || res.length === 0) {
          return;
        }

        const user = res[0];

        this.form = {
          name: (
            (user.FirstName || "") +
            " " +
            (user.MiddleName || "") +
            " " +
            (user.LastName || "")
          ).trim(),

          phone: user.EmergencyNumber || "",

          email: user.PrimaryEmail || "",

          role: user.Role ? user.Role : "",

          organization: user.SchoolName || "",
        };
        this.cd.detectChanges();
      },

      error: (err) => {
        console.log("User API Error:", err);
      },
    });
  }

  saveToLocalStorage() {
    localStorage.setItem("userDetails", JSON.stringify(this.form));
  }

  clearError(field: any) {
    if (this.form[field]) {
      delete this.errors[field];
    }

    if (this.answers[field]) {
      delete this.errors[field];
    }
  }

  validate() {
    this.errors = {};

    let valid = true;

    if (!this.form.name) {
      this.errors.name = "Name required";

      valid = false;
    }

    if (!this.form.phone || this.form.phone.length !== 10) {
      this.errors.phone = "Valid phone required";

      valid = false;
    }

    if (!this.form.email || !this.form.email.includes("@")) {
      this.errors.email = "Valid email required";

      valid = false;
    }

    if (!this.form.role) {
      this.errors.role = "Role required";

      valid = false;
    }

    if (!this.form.organization) {
      this.errors.organization = "Organization required";

      valid = false;
    }

    return valid;
  }

  next() {
    if (!this.validate()) {
      return;
    }

    this.isLoading = true;

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const url =
      "UserFeedbackSelectByQuery" +
      "?TenantID=" +
      this.tenantId +
      "&SchoolID=" +
      this.schoolId +
      "&Query=UserID=" +
      this.userId +
      "%20AND%20CMonth=" +
      currentMonth +
      "%20AND%20CYear=" +
      currentYear;

    this.api.postUrlData(url, null).subscribe((res: any) => {
      const list = res.UserFeedbackList || [];

      if (list.length > 0) {
        this.feedbackId = list[0].UserFeedbackID;
        this.currentStep = 3;
        this.thankyouStatus = "already";
        this.isLoading = false;

        return; // STOP HERE
      }

      // No record found → now insert
      this.insertFeedback();
    });
  }

  insertFeedback() {
    const payload = {
      TenantID: this.tenantId,
      SchoolID: this.schoolId,
      UserID: this.userId,
      RoleID: this.roleId,
      CMonth: new Date().getMonth() + 1,
      CYear: new Date().getFullYear(),
      Phone: this.form.phone,
      Name: this.form.name,
      Role: this.form.role,
      Organization: this.form.organization,
      Email: this.form.email,
      Remarks: "",
      UpdatedByUser: this.form.name,
    };

    this.api
      .postUrlData("UserFeedbackInsert", JSON.stringify(payload))
      .subscribe((res: any) => {
        this.feedbackId = res.UserFeedbackID;
        this.currentStep = 2;
        this.loadQuestions();
      });
  }

  loadQuestions() {
    this.isLoading = true;

    this.api
      .postUrlData("UserQuestionSelectAll?tenantID=1", null)
      .subscribe({
        next: (res: any) => {
          console.log("Questions:", res);

          this.questions =
            res && res.UserQuestionList
              ? res.UserQuestionList.map((q: any) => ({
                UserQuestionID: q.UserQuestionID,

                SurveyQuestion: q.SurveyQuestion,

                inputType: q.InputType ? q.InputType.toLowerCase() : "text",

                options: q.ListofDropValues
                  ? q.ListofDropValues.split(",")
                  : [],
              }))
              : [];

          this.isLoading = false;

          this.cd.detectChanges();
        },

        error: (err) => {
          console.log("Question Error:", err);

          this.errorMessage = "Unable to load questions";

          this.isLoading = false;
        },
      });
  }

  submit() {
    this.errors = {};

    let valid = true;

    this.questions.forEach((q: any) => {
      const value = this.answers[q.UserQuestionID];

      if (value === undefined || value === "") {
        this.errors[q.UserQuestionID] = "Required";

        valid = false;
      }
    });

    if (!valid) {
      return;
    }

    const requests = Object.keys(this.answers).map((key) => {
      const payload = {
        TenantID: this.tenantId,

        SchoolID: this.schoolId,

        Fk_UserFeedBackID: this.feedbackId,

        Fk_UserQuestionID: Number(key),

        CheckListValue:
          typeof this.answers[key] === "number"
            ? this.answers[key].toString()
            : this.answers[key],

        Remarks: "",

        UpdatedByUser: this.form.name,
      };

      console.log("Answer Payload:", payload);

      return this.api.postUrlData(
        "UserFeedbackAnswerInsert",
        JSON.stringify(payload),
      );
    });

    forkJoin(requests).subscribe({
      next: (res) => {
        console.log("Answer Response:", res);

        this.currentStep = 3;

        this.thankyouStatus = "success";

        localStorage.removeItem("userDetails");
      },

      error: (err) => {
        console.log("Submit Error:", err);
      },
    });
  }

  trackByQuestion(index: number, item: any) {
    return item.UserQuestionID;
  }

  remindLater() {
    window.location.reload();
  }
}
