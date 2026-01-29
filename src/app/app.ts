import { Component, inject } from '@angular/core';
import { ChatbotService } from 'chatbot-plugin';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <h1 class="text-2xl font-bold mb-6 text-gray-800">Company Portal</h1>
      
      <button 
        (click)="openBot()"
        class="bg-white border border-gray-300 px-6 py-2 rounded shadow-sm hover:bg-gray-50 transition-colors shadow-md hover:-translate-y-0.5 active:translate-y-0"
      >
        Open Policy Bot
      </button>
    </div>
  `,
})
export class App {
  // Inject the service from your library
  private chatbot = inject(ChatbotService);

  openBot() {
    this.chatbot.open();
  }
}