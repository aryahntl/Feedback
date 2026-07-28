import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { ActivatedRoute, Router } from '@angular/router';
import { Api } from '../services/api';
import { BreadcrumbService } from '../breadcrum/breadcrumbService';

export interface FeedbackQuestion {
  FeedbackQuestionID: number;
  FeedbackFormID: number;
  QuestionText: string;
  QuestionType: string;      // 'Text' | 'Rating' | 'YesNo' | 'MCQ' | 'Dropdown'
  Options: string;           // comma-separated, only used for MCQ / Dropdown
  IsRequired: boolean;
  DisplayOrder: number;
  IsActive: boolean;
  DateAdded?: string;
  DateModified?: string;
}

@Component({
  selector: 'app-feedback-question',
  templateUrl: './feedback-question.component.html',
  styleUrls: ['./feedback-question.component.css']
})
export class FeedbackQuestionComponent implements OnInit {

  feedbackFromID: number;

  questionTypes = [
    { value: 'Text', label: 'Text Answer' },
    { value: 'Rating', label: 'Star Rating (1-5)' },
    { value: 'YesNo', label: 'Yes / No' },
    { value: 'MCQ', label: 'Multiple Choice' },
    { value: 'Dropdown', label: 'Dropdown' }
  ];

  questions: FeedbackQuestion[] = [];
  loading = false;
  saving = false;
  errorMsg = '';
  FeedBackFormDetails: any = {};

  questionForm: FormGroup;
  editingId: number = null; // null = adding new, otherwise ID of question being edited
  selectedQuestion: FeedbackQuestion;

  constructor(private fb: FormBuilder, private api: Api, private route: ActivatedRoute, private router: Router, private breadcrumbService: BreadcrumbService) { }

  ngOnInit(): void {

    this.buildForm();

    this.route.params.subscribe(params => {

      this.feedbackFromID = Number(params.id);

      const count = this.breadcrumbService.getIndexBreadcrumbs();

      this.api.setbreadCrumb(
        count + 1,
        'Feedback Invitation',
        'feedbackform',
        this.feedbackFromID
      );

      this.getFeedbackformDetails();

      this.loadQuestions();

    });


    // Options is only required for MCQ / Dropdown — toggle validator live
    this.questionForm.get('QuestionType').valueChanges.subscribe((type: string) => {
      const optionsControl = this.questionForm.get('Options');
      if (type === 'MCQ' || type === 'Dropdown') {
        optionsControl.setValidators([Validators.required]);
      } else {
        optionsControl.clearValidators();
        optionsControl.setValue('');
      }
      optionsControl.updateValueAndValidity();
    });
  }


  getFeedbackformDetails() {
    this.api.postUrlData(`FeedbackFormSelectAllByQuery?Query=FeedbackFormID=${this.feedbackFromID}&OrderByColumns=Signature`, null
    ).subscribe((res: any) => {
      console.log(res.FeedbackFormList[0]);
      this.FeedBackFormDetails = res.FeedbackFormList[0];
    });
  }


  buildForm(): void {
    this.questionForm = this.fb.group({
      QuestionText: ['', Validators.required],
      QuestionType: ['Text', Validators.required],
      Options: [''],
      IsRequired: [true],
      DisplayOrder: [1, [Validators.required, Validators.min(1)]],
      IsActive: [true]
    });
  }

  get needsOptions(): boolean {
    const type = this.questionForm.get('QuestionType').value;
    return type === 'MCQ' || type === 'Dropdown';
  }

  loadQuestions(): void {
    this.loading = true;
    this.errorMsg = '';

    const query = 'FeedbackFormID=' + encodeURIComponent(this.feedbackFromID);

    this.api.postUrlData(`FeedbackQuestionSelectAllByQuery?Query=${query}&OrderByColumns=IsActive`, null).subscribe(
      (res) => {
        const list: FeedbackQuestion[] = res.FeedbackQuestionList || res || [];
        this.questions = list
          .slice()
          .sort((a, b) => (a.DisplayOrder || 0) - (b.DisplayOrder || 0));
        this.loading = false;
      },
      (err) => {
        console.log('Load questions error:', err);
        this.errorMsg = 'Unable to load questions for this form';
        this.loading = false;
      }
    );
  }

  nextDisplayOrder(): number {
    if (!this.questions.length) { return 1; }
    return Math.max(...this.questions.map(q => q.DisplayOrder || 0)) + 1;
  }

  addNew(): void {
    this.editingId = null;
    this.buildForm();
    this.questionForm.patchValue({ DisplayOrder: this.nextDisplayOrder() });
  }

  editQuestion(q: FeedbackQuestion): void {
    this.editingId = q.FeedbackQuestionID;
    this.selectedQuestion = q;
    this.questionForm.patchValue({
      QuestionText: q.QuestionText,
      QuestionType: q.QuestionType,
      Options: q.Options,
      IsRequired: q.IsRequired,
      DisplayOrder: q.DisplayOrder,
      IsActive: q.IsActive
    });
  }

  cancelEdit(): void {
    this.editingId = null;
    this.buildForm();
  }

  onSubmit(): void {
    if (this.questionForm.invalid) {
      this.questionForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMsg = '';
    const formValue = this.questionForm.value;

    const payload = {
      FeedbackFormID: this.feedbackFromID,
      QuestionText: formValue.QuestionText,
      QuestionType: formValue.QuestionType,
      Options: this.needsOptions ? formValue.Options : '',
      IsRequired: formValue.IsRequired,
      DisplayOrder: formValue.DisplayOrder,
      IsActive: formValue.IsActive,
      UpdatedByUser: 'Admin' // replace with logged-in user's name

    };

    if (this.editingId) {
      // ── Update existing question ──
      const updatePayload = {
        FeedbackQuestionID: this.editingId,
        ...payload, DateAdded: this.selectedQuestion.DateAdded,
        DateModified: new Date()
      };
      this.api.postUrlData("FeedbackQuestionUpdate", JSON.stringify(updatePayload)).subscribe(
        () => {
          this.saving = false;
          this.cancelEdit();
          this.loadQuestions();
        },
        (err) => {
          console.log('Update question error:', err);
          this.errorMsg = 'Unable to save changes';
          this.saving = false;
        }
      );
    } else {
      // ── Insert new question ──
      var InsertPayload = { ...payload, DateAdded: new Date() };
      this.api.postUrlData("FeedbackQuestionInsert", JSON.stringify(InsertPayload)).subscribe(
        () => {
          this.saving = false;
          this.buildForm();
          this.questionForm.patchValue({ DisplayOrder: this.nextDisplayOrder() });
          this.loadQuestions();
        },
        (err) => {
          console.log('Insert question error:', err);
          this.errorMsg = 'Unable to add the question';
          this.saving = false;
        }
      );
    }
  }

  deleteQuestion(q: FeedbackQuestion): void {
    if (!confirm('Delete this question? This cannot be undone.')) { return; }

    this.api.postUrlData("FeedbackQuestionDelete?FeedbackQuestionID=" + q.FeedbackQuestionID, {}).subscribe(
      () => {
        this.questions = this.questions.filter(item => item.FeedbackQuestionID !== q.FeedbackQuestionID);
        if (this.editingId === q.FeedbackQuestionID) { this.cancelEdit(); }
      },
      (err) => {
        console.log('Delete question error:', err);
        this.errorMsg = 'Unable to delete this question';
      }
    );
  }

  // Quick toggle for IsActive directly from the list, without opening the edit form
  toggleActive(q: FeedbackQuestion): void {
    const payload = { ...q, IsActive: !q.IsActive, UpdatedByUser: 'Admin' };
    this.api.postUrlData("FeedbackQuestionUpdate", JSON.stringify(payload)).subscribe(
      () => { q.IsActive = !q.IsActive; },
      (err) => {
        console.log('Toggle active error:', err);
        this.errorMsg = 'Unable to update status';
      }
    );
  }

  moveUp(index: number): void {
    if (index === 0) { return; }
    this.swapOrder(index, index - 1);
  }

  moveDown(index: number): void {
    if (index === this.questions.length - 1) { return; }
    this.swapOrder(index, index + 1);
  }

  private swapOrder(indexA: number, indexB: number): void {
    const qA = this.questions[indexA];
    const qB = this.questions[indexB];
    const tempOrder = qA.DisplayOrder;
    qA.DisplayOrder = qB.DisplayOrder;
    qB.DisplayOrder = tempOrder;

    [qA, qB].forEach(q => {
      const payload = { ...q, UpdatedByUser: 'Admin' };
      this.api.postUrlData("FeedbackQuestionUpdate", JSON.stringify(payload)).subscribe(
        () => { },
        (err) => console.log('Reorder error:', err)
      );
    });

    this.questions.sort((a, b) => (a.DisplayOrder || 0) - (b.DisplayOrder || 0));
  }
}
