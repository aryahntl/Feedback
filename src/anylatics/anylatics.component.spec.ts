import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AnylaticsComponent } from './anylatics.component';

describe('AnylaticsComponent', () => {
  let component: AnylaticsComponent;
  let fixture: ComponentFixture<AnylaticsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AnylaticsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AnylaticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
