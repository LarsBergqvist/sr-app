import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';

import { ChannelsListComponent } from './channels-list.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SRApiService } from '../../services/srapi.service';

describe('ChannelsListComponent', () => {
  let component: ChannelsListComponent;
  let fixture: ComponentFixture<ChannelsListComponent>;
  let service: any;

  beforeEach(
    waitForAsync(() => {
      service = {
        channels$: of([])
      };
      TestBed.configureTestingModule({
        declarations: [ChannelsListComponent],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
        providers: [{ provide: SRApiService, useValue: service }]
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(ChannelsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
