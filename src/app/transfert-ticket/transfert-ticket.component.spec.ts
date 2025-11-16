import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransfertTicketComponent } from './transfert-ticket.component';

describe('TransfertTicketComponent', () => {
  let component: TransfertTicketComponent;
  let fixture: ComponentFixture<TransfertTicketComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransfertTicketComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransfertTicketComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
