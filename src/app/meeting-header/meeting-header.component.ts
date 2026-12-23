
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-meeting-header',
  templateUrl: './meeting-header.component.html',
  styleUrls: ['./meeting-header.component.css']
})
export class MeetingHeaderComponent {

  @Input() organizationName = '';
  @Input() organizationLogo = '';
  @Input() loading = false;
  @Input() organizationID = 0;

  @Output() refresh = new EventEmitter<void>();
  @Output() menuToggle = new EventEmitter<void>();


}
