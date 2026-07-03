import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { UserQuestionComponent } from './user-question/user-question.component';

const routes: Routes = [

  { path: '', redirectTo: 'userquestion', pathMatch: 'full' },
  { path: 'userquestion', component: UserQuestionComponent}

]

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }