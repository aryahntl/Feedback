import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomWeeklyPendingReportComponent } from './custom-weekly-pending-report.component';

describe('CustomWeeklyPendingReportComponent', () => {
  let component: CustomWeeklyPendingReportComponent;
  let fixture: ComponentFixture<CustomWeeklyPendingReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CustomWeeklyPendingReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomWeeklyPendingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
