import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { BreadcrumbService } from './breadcrumbService';


 
 
@Component({
  selector: 'app-breadcrum',
  templateUrl: './breadcrum.component.html',
  styleUrls: ['./breadcrum.component.css']
})
export class BreadcrumbComponent implements OnInit {

  @Input() showPosPage?: boolean;
  @Input() invitation?: boolean;
  @Input() showRating?: boolean;
  @Output() toggleFeedbackDashbord = new EventEmitter(); 

 

  breadcrumbs: { label: string, link: string, keyId: string }[];

  constructor(private breadcrumbService: BreadcrumbService, private router: Router) {
   
  }

  

  ngOnInit(): void {
    this.breadcrumbService.breadcrumbs$.subscribe(breadcrumbs => {
      this.breadcrumbs = breadcrumbs;
    });
  }

  clearBreadcrumbs(): void {
    this.breadcrumbService.clearBreadcrumbs();
  }
  toggleFlag() {
    this.showPosPage =false;
    this.invitation = false;
    this.showRating = false;
   
    this.toggleFeedbackDashbord.emit(false);
  }
  ActionClicked(item:any)
  {
   
    if (item.label == 'Feedback Dashboard') {
      this.toggleFlag();
    
    }
    //console.log(item);   
    this.breadcrumbService.setBreadcrumbs(this.breadcrumbService.breadcrumbsSubject.value.filter(ad => ad.Indexlevel < item.Indexlevel));
    this.router.navigate(['/' + item.link]);
  }

}

