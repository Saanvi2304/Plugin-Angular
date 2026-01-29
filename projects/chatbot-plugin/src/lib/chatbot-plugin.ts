import {
  Component,
  Injectable,
  signal,
  inject,
  ViewChild,
  ElementRef,
  effect,
  Input
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Dialog, DialogRef } from '@angular/cdk/dialog';

type ChatMessage = {
  role: 'user' | 'bot';
  content: string;
};

@Component({
  selector: 'lib-chatbot-plugin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  host: {
    '[style.--primary]': 'primaryColor',
    '[style.--primary-dark]': 'primaryDarkColor',
    '[style.--bg-light]': 'bgLight'
  },
  styles: [`
    :host {
      --primary: #5d2498;
      --primary-dark: #3a165f;
      --bg-light: #fcfaff;
    }

    @keyframes messageSlideIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-message { animation: messageSlideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards; }

    .avatar-shimmer::before {
      content: '';
      position: absolute;
      top: 0; left: 0; width: 100%; height: 100%;
      background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.3), transparent);
      transform: translateX(-100%);
      transition: transform 0.6s;
    }
    .group:hover .avatar-shimmer::before { transform: translateX(100%); }
  `],
  template: `
    <div class="fixed inset-0 w-screen h-screen flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm pointer-events-auto">
      <div class="flex flex-col h-full max-h-[85vh] w-full max-w-[450px] md:max-w-[650px] lg:max-w-[800px]
                  bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-gray-100">

        <div class="flex items-center justify-between px-6 py-4 bg-[var(--primary)] text-white shrink-0">
          <div class="flex items-center gap-4">
            <div class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center border border-white/10 shadow-inner">
               <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 8V4H8" />
                  <rect width="16" height="12" x="4" y="8" rx="2" />
                  <path d="M2 14h2" />
                  <path d="M20 14h2" />
                  <path d="M15 13v2" />
                  <path d="M9 13v2" />
               </svg>
            </div>
            <div class="flex flex-col">
              <span class="font-bold tracking-tight text-lg leading-tight">{{ botName }}</span>
              <div class="flex items-center gap-1.5">
                <span class="relative flex h-2 w-2">
                  <span 
                    *ngIf="isOnline()"
                    class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span 
                    class="relative inline-flex rounded-full h-2 w-2"
                    [ngClass]="isOnline() ? 'bg-green-500' : 'bg-red-500'"></span>
                </span>
                <span class="text-[9px] text-purple-200 uppercase tracking-widest font-black">
                  {{ isOnline() ? onlineStatusText : offlineStatusText }}
                </span>
              </div>
            </div>
          </div>
          <button (click)="dialogRef.close()" class="p-2 hover:bg-white/10 rounded-full transition-all active:scale-75">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div #scrollContainer class="flex-1 overflow-y-auto p-6 space-y-8 bg-[var(--bg-light)] scroll-smooth">
          <div *ngFor="let msg of messages()" 
               class="animate-message group flex items-end gap-3"
               [ngClass]="msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'">
            
            <div class="avatar-shimmer relative w-10 h-10 shrink-0 rounded-[14px] flex items-center justify-center shadow-md transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 overflow-hidden"
                 [ngClass]="msg.role === 'user' ? 'bg-gradient-to-br from-[var(--primary)] to-[var(--primary-dark)]' : 'bg-gradient-to-br from-blue-500 to-indigo-600'">
               
               <svg *ngIf="msg.role === 'bot'" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 8V4H8" />
                  <rect width="16" height="12" x="4" y="8" rx="2" />
                  <path d="M15 13v2" />
                  <path d="M9 13v2" />
               </svg>

               <svg *ngIf="msg.role === 'user'" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
               </svg>
            </div>

            <div class="flex flex-col max-w-[75%]" [ngClass]="msg.role === 'user' ? 'items-end' : 'items-start'">
              <div class="relative px-4 py-3 text-[15px] leading-relaxed transition-all duration-300 shadow-sm group-hover:-translate-y-1 group-hover:shadow-lg"
                [ngClass]="msg.role === 'user' 
                  ? 'bg-[var(--primary)] text-white rounded-2xl rounded-br-none' 
                  : 'bg-white text-gray-800 border border-gray-100 rounded-2xl rounded-bl-none group-hover:border-[var(--primary)]/30'">
                {{ msg.content }}
              </div>
            </div>
          </div>

          <div *ngIf="isLoading()" class="flex justify-start">
            <div class="bg-white border border-gray-100 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex gap-1.5">
              <span class="w-2 h-2 bg-[var(--primary)]/40 rounded-full animate-bounce"></span>
              <span class="w-2 h-2 bg-[var(--primary)]/40 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span class="w-2 h-2 bg-[var(--primary)]/40 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        </div>

        <div class="p-3 bg-white border-t border-gray-50 shrink-0">
          <form (submit)="sendMessage()" class="relative flex items-center gap-2">
            <input
              [(ngModel)]="userInput"
              name="chatInput"
              [disabled]="isLoading()"
              [placeholder]="inputPlaceholder"
              class="flex-1 px-4 py-2.5 bg-gray-100 border-2 border-transparent
                     focus:border-[var(--primary)]/10 focus:bg-white
                     rounded-xl outline-none transition-all text-[15px]"
            />
            <button 
              type="submit" 
              [disabled]="isLoading() || !userInput.trim()"
              class="group relative overflow-hidden px-5 py-2.5 bg-gradient-to-br from-[var(--primary)] to-[var(--primary-dark)] text-white font-bold rounded-xl shadow-md transition-all duration-300 hover:-translate-y-0.5 active:scale-95 disabled:opacity-50"
            >
              <div class="absolute inset-0 w-0 h-0 m-auto rounded-full bg-white/20 transition-all duration-500 ease-out group-hover:w-60 group-hover:h-60"></div>
              <div class="relative flex items-center gap-2">
                <span class="hidden md:block text-sm">{{ sendButtonText }}</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
            </button>
          </form>
        </div>
      </div>
    </div>
  `
})
export class ChatbotComponent {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  @Input() botName: string = 'Policy Bot';
  @Input() initialMessage: string = 'Welcome I am the HR Policy Bot. How can I help?';
  @Input() inputPlaceholder: string = 'Ask a policy question...';
  @Input() sendButtonText: string = 'Send';
  @Input() onlineStatusText: string = 'System Online';
  @Input() offlineStatusText: string = 'System Offline';
  
  @Input() primaryColor: string = '#5d2498';
  @Input() primaryDarkColor: string = '#3a165f';
  @Input() bgLight: string = '#fcfaff';

  messages = signal<ChatMessage[]>([]);

  userInput = '';
  isLoading = signal(false);
  isOnline = signal(true); // track online/offline status


  //session management 
  sessionId: string;

  constructor(public dialogRef: DialogRef) {
    let sessionId = sessionStorage.getItem('chatSessionId');
    if (!sessionId) {
      sessionId = `session${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('chatSessionId', sessionId);
    }
    this.sessionId = sessionId;

    effect(() => {
      this.messages();
      queueMicrotask(() => this.scrollToBottom());
    });
  }

  ngOnInit() {
    // Initialize messages with the custom initial message
    this.messages.set([
      { role: 'bot', content: this.initialMessage }
    ]);
  }


  //function helps to scroll to bottom on new message
  private scrollToBottom(): void {
    if (!this.scrollContainer) return;
    this.scrollContainer.nativeElement.scrollTop =
      this.scrollContainer.nativeElement.scrollHeight;
  }


  //function to send message
  async sendMessage() {
    const text = this.userInput.trim();
    if (!text) return;

    this.messages.update(m => [...m, { role: 'user', content: text }]);
    this.userInput = '';
    this.isLoading.set(true);

    const botIndex = this.messages().length;
    this.messages.update(m => [...m, { role: 'bot', content: '' }]);

    // ORIGINAL API CALL (commented out for testing) 
    // await this.handleStreamingResponse(text, botIndex);


    // TESTING ONLY - remove this block when integrating 
    const response = 'Processing. I am analyzing the policy documents now to find your answer. Processing. I am analyzing the policy documents now to find your answer. Processing. I am analyzing the policy documents now to find your answer. Processing. I am analyzing the policy documents now to find your answer. Processing. I am analyzing the policy documents now to find your answer. Processing. I am analyzing the policy documents now to find your answer. Processing. I am analyzing the policy documents now to find your answer. Processing. I am analyzing the policy documents now to find your answer. Processing. I am analyzing the policy documents now to find your answer. ';
    let i = 0;
    const interval = setInterval(() => {
      this.messages.update(m => {
        m[botIndex].content += response[i];
        return [...m];
      });
      i++;
      if (i >= response.length) {
        clearInterval(interval);
        this.isLoading.set(false);
      }
    }, 18);
    // END TESTING BLOCK 
  }




  // handleStreamingResponse - matches original js exactly 
  async handleStreamingResponse(message: string, botIndex: number) {
    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: message,
          sessionid: this.sessionId
        })
      });

      if (!response.ok) throw new Error('Streaming not available');

      this.isOnline.set(true); 

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader');
      
      const decoder = new TextDecoder();
      let fullResponse = '';

      while (true) {
        const {value, done} = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.token) {
                fullResponse += data.token;
                this.messages.update(m => {
                  m[botIndex].content = fullResponse;
                  return [...m];
                });
              }
              if (data.done) break;
            } catch (e) {
              console.error('Error parsing stream data:', e);}
          }
        }
      }
    } catch (error) {
      console.error('Streaming failed, falling back to regular API:', error);
      try {
        await this.handleRegularResponse(message, botIndex);
      } catch (fallbackError) {
        this.isOnline.set(false); 
        console.error('All API calls failed:', fallbackError);
        this.messages.update(m => {
          m[botIndex].content = "⚠️ Connection lost. Please check your network.";
          return [...m];
        });
      }
    } finally {
      this.isLoading.set(false);
    }
  }

  // handleRegularResponse 
  async handleRegularResponse(message: string, botIndex: number) {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: message,
          sessionid: this.sessionId
        })
      });

      if (!response.ok) throw new Error('Network response was not ok');

      const data = await response.json();
      
      this.isOnline.set(true); 
      
      this.messages.update(m => {
        m[botIndex].content = data.response;
        return [...m];
      });

    } catch (error) {
      console.error('Error:', error);
      this.isOnline.set(false); 
      this.messages.update(m => {
        m[botIndex].content = "⚠️ Sorry, an error occurred while processing your request. Please try again.";
        return [...m];
      });
    } finally {
      this.isLoading.set(false);
    }
  }
}

@Injectable({ providedIn: 'root' })
export class ChatbotService {
  private dialog = inject(Dialog);
  open() {
    this.dialog.open(ChatbotComponent, {
      width: '100vw',
      height: '100vh',
      maxWidth: '100vw',
      panelClass: 'p-0'
    });
  }
}