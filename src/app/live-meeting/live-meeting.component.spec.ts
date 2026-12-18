import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LiveMeetingComponent } from './live-meeting.component';

describe('LiveMeetingComponent', () => {
  let component: LiveMeetingComponent;
  let fixture: ComponentFixture<LiveMeetingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LiveMeetingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LiveMeetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
