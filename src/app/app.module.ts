import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { FormsModule } from '@angular/forms';

import { environment } from '../environments/environment';

import { AppComponent } from './app.component';
import { UserQuestionComponent } from './user-question/user-question.component';
import { FeedbackDashboardComponent } from './feedback-dashboard/feedback-dashboard.component';
import { BreadcrumbComponent } from './breadcrum/breadcrum.component';
import { UserFeedbackComponent } from './user-feedback/user-feedback.component';
import { FeedbackReportComponent } from './feedback-report/feedback-report.component';

@NgModule({
  declarations: [
    AppComponent,
    UserQuestionComponent,
    FeedbackDashboardComponent,
    BreadcrumbComponent,
    UserFeedbackComponent,
    FeedbackReportComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule
  ],
  providers: [
    {
      provide: 'BASE_URL',
      useValue: environment.apiUrl
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }