import { TestBed } from '@angular/core/testing';

import { CartSqlService } from './sqlite.service';

describe('SqliteService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: CartSqlService = TestBed.get(CartSqlService);
    expect(service).toBeTruthy();
  });
});
