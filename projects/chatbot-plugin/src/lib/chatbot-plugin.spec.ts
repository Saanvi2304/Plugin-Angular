import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatbotPlugin } from './chatbot-plugin';

describe('ChatbotPlugin', () => {
  let component: ChatbotPlugin;
  let fixture: ComponentFixture<ChatbotPlugin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatbotPlugin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChatbotPlugin);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
