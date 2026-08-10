import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AgentReportCardComponent } from './agent-report-card.component';

describe('AgentReportCardComponent', () => {
  let component: AgentReportCardComponent;
  let fixture: ComponentFixture<AgentReportCardComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AgentReportCardComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AgentReportCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
