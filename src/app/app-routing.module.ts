import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { UserQuestionComponent } from './user-question/user-question.component';
import { FeedbackDashboardComponent } from './feedback-dashboard/feedback-dashboard.component';
import { UserFeedbackComponent } from './user-feedback/user-feedback.component';
import { FeedbackFormComponent } from './feedback-form/feedback-form.component';
import { FeedbackPageComponent } from './feedback-page/feedback-page.component';
import { FeedbackResponseComponent } from './feedback-response/feedback-response.component';
import { FeedbackReportComponent } from './feedback-report/feedback-report.component';
import { FeedbackComponent } from './feedback/feedback.component';
import { FeedbackQuestionComponent } from './feedback-question/feedback-question.component';

const routes: Routes = [

  { path: '', redirectTo: 'Feedbackform', pathMatch: 'full' },
  { path: 'userquestion', component: UserQuestionComponent },
  { path: 'feedbackdashboard', component: FeedbackDashboardComponent },
  { path: 'userfeedback', component: UserFeedbackComponent },
  { path: 'Feedbackform/:id', component: FeedbackFormComponent },
  { path: 'Feedbackform', component: FeedbackComponent },
  { path: 'feedback-question/:id', component: FeedbackQuestionComponent },

  { path: 'feedbackResponse/:id', component: FeedbackResponseComponent },
  { path: 'FeedbackPage', component: FeedbackPageComponent },
  { path: 'FeedbackReport', component: FeedbackReportComponent },
  { path: 'FeedbackQuestion', component: FeedbackQuestionComponent }




]

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }