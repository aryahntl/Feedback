import { TestBed } from '@angular/core/testing';

import { UserQuestionService } from './user-question.service';

describe('UserQuestionService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: UserQuestionService = TestBed.get(UserQuestionService);
    expect(service).toBeTruthy();
  });
});
