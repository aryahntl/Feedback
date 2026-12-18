import { BrowserModule } from '@angular/platform-browser';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxQRCodeModule } from 'ngx-qrcode2';
import { GridModule } from 'smart-webcomponents-angular/grid';
import { WindowModule } from 'smart-webcomponents-angular/window';
import { NgxMasonryModule } from 'ngx-masonry';
import { DatePipe } from '@angular/common';

import { environment } from '../environments/environment';
import { ModalsComponent } from './modals/modals.component';

import { AppComponent } from './app.component';
import { UserQuestionComponent } from './user-question/user-question.component';
import { FeedbackDashboardComponent } from './feedback-dashboard/feedback-dashboard.component';
import { BreadcrumbComponent } from './breadcrum/breadcrum.component';
import { UserFeedbackComponent } from './user-feedback/user-feedback.component';
import { FeedbackReportComponent } from './feedback-report/feedback-report.component';
import { FeedbackFormComponent } from './feedback-form/feedback-form.component';
import { FeedbackResponseComponent } from './feedback-response/feedback-response.component';
import { FeedbackPageComponent } from './feedback-page/feedback-page.component';
import { StarRatingComponent } from './star-rating/star-rating.component';
import { FeedbackComponent } from './feedback/feedback.component';
import { FeedbackQuestionComponent } from './feedback-question/feedback-question.component';
import { TicketResponseComponent } from './ticket-response/ticket-response.component';
import { AgentReportCardComponent } from './agent-report-card/agent-report-card.component';
import { AnylaticsComponent } from './anylatics/anylatics.component';
import { CustomWeeklyPendingReportComponent } from './custom-weekly-pending-report/custom-weekly-pending-report.component';
import { MeetingDashboardComponent } from './meeting-dashboard/meeting-dashboard.component';
import { LoginComponent } from './login/login.component';
import { MeetingFooterComponent } from './meeting-footer/meeting-footer.component';
import { MeetingHeaderComponent } from './meeting-header/meeting-header.component';
import { MeetingSidebarComponent } from './meeting-sidebar/meeting-sidebar.component';
import { LiveMeetingComponent } from './live-meeting/live-meeting.component';


@NgModule({
  declarations: [
    AppComponent,
    UserQuestionComponent,
    FeedbackDashboardComponent,
    BreadcrumbComponent,
    UserFeedbackComponent,
    FeedbackReportComponent,
    FeedbackFormComponent,
    FeedbackResponseComponent,
    FeedbackPageComponent,
    StarRatingComponent,
    FeedbackComponent,
    FeedbackQuestionComponent,
    ModalsComponent,
    TicketResponseComponent,
    AgentReportCardComponent,
    AnylaticsComponent,
    CustomWeeklyPendingReportComponent,
    MeetingDashboardComponent,
    LoginComponent,
    MeetingFooterComponent,
    MeetingHeaderComponent,
    MeetingSidebarComponent,
    LiveMeetingComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    NgxQRCodeModule,
    GridModule,
    WindowModule,
    ReactiveFormsModule,
    NgxMasonryModule
  ],
  providers: [
    DatePipe,
    {
      provide: 'BASE_URL',
      useValue: environment.apiUrl
    }
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }