import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { UserQuestionComponent } from './user-question/user-question.component';
import { FeedbackDashboardComponent } from './feedback-dashboard/feedback-dashboard.component';
import { UserFeedbackComponent } from './user-feedback/user-feedback.component';

const routes: Routes = [

  { path: '', redirectTo: 'userquestion', pathMatch: 'full' },
  { path: 'userquestion', component: UserQuestionComponent },
  { path: 'feedbackdashboard', component: FeedbackDashboardComponent },
  { path: 'userfeedback', component: UserFeedbackComponent }


]

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }