import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResubmitTicketComponent } from './resubmit-ticket.component';

describe('ResubmitTicketComponent', () => {
  let component: ResubmitTicketComponent;
  let fixture: ComponentFixture<ResubmitTicketComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResubmitTicketComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResubmitTicketComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
