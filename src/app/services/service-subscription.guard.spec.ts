import { TestBed, async, inject } from '@angular/core/testing';

import { ServiceSubscriptionGuard } from './service-subscription.guard';

describe('ServiceSubscriptionGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ServiceSubscriptionGuard]
    });
  });

  it('should ...', inject([ServiceSubscriptionGuard], (guard: ServiceSubscriptionGuard) => {
    expect(guard).toBeTruthy();
  }));
});
