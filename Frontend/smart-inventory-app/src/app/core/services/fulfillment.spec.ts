import { TestBed } from '@angular/core/testing';

import { Fulfillment } from './fulfillment';

describe('Fulfillment', () => {
  let service: Fulfillment;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Fulfillment);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
