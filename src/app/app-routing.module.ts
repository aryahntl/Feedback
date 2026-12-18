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
import { TicketResponseComponent } from './ticket-response/ticket-response.component';
import { AgentReportCardComponent } from './agent-report-card/agent-report-card.component';
import { AnylaticsComponent } from './anylatics/anylatics.component';
import { CustomWeeklyPendingReportComponent } from './custom-weekly-pending-report/custom-weekly-pending-report.component';
import { LoginComponent } from './login/login.component';
import { LiveMeetingComponent } from './live-meeting/live-meeting.component';
import { MeetingDashboardComponent } from './meeting-dashboard/meeting-dashboard.component';

const routes: Routes = [
    {
    path: '',
    redirectTo: 'Dashboard',
    pathMatch: 'full'
  },
  {
  path: 'login',  component: LoginComponent},
  {
    path: 'meeting/join/:meetingCode',
    component: LiveMeetingComponent
},
  {
    path: 'MeetingDashboard',
    component: MeetingDashboardComponent
  },
  {
    path: '**', redirectTo:'login'},
  { path: 'userquestion', component: UserQuestionComponent },
  { path: 'feedbackdashboard', component: FeedbackDashboardComponent },
  { path: 'userfeedback', component: UserFeedbackComponent },
  { path: 'feedbackForm/:id', component: FeedbackFormComponent },

  {
    path: 'feedbackform',
    component: FeedbackComponent,
    runGuardsAndResolvers: 'always'
  },

  { path: 'customfeedbackquestion/:id', component: FeedbackQuestionComponent },
  { path: 'feedbackResponse/:id', component: FeedbackResponseComponent },
  { path: 'FeedbackPage', component: FeedbackPageComponent },
  { path: 'FeedbackReport', component: FeedbackReportComponent },
  { path: 'customfeedbackquestion', component: FeedbackQuestionComponent },
  { path: 'ticket', component: TicketResponseComponent },
{ path: 'anylatics', component: AnylaticsComponent },
{ path: 'agent-report-card', component: AgentReportCardComponent },
{ path: 'custom-weekly-pending-report', component: CustomWeeklyPendingReportComponent }

];

@NgModule({
  // ✅ Add onSameUrlNavigation: 'reload'
  imports: [RouterModule.forRoot(routes, { onSameUrlNavigation: 'reload' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }