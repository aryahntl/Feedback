import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { FormsModule,ReactiveFormsModule  } from '@angular/forms';
import { NgxQRCodeModule } from 'ngx-qrcode2';
import { GridModule } from 'smart-webcomponents-angular/grid';
import { WindowModule } from 'smart-webcomponents-angular/window';
import { NgxMasonryModule } from 'ngx-masonry';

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
    ModalsComponent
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
    {
      provide: 'BASE_URL',
      useValue: environment.apiUrl
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }