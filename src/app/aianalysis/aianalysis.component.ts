import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GeminiService } from '../services/gemini.service';
import { TicketResponse } from '../../models/ticket-response.model';

@Component({
  selector: 'app-ai-analysis',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './aianalysis.component.html',
  styleUrls: ['./aianalysis.component.scss'],
})
export class AIAnalysisComponent implements OnChanges {
  @Input() showModal = false;
  @Input() ticket: TicketResponse | null = null;
  @Output() close = new EventEmitter<void>();

  aiChatHistory: { role: 'user' | 'ai'; content: string }[] = [];
  isAILoading = false;
  aiError = '';
  aiPromptForm: FormGroup;

  constructor(
    private geminiService: GeminiService,
    private fb: FormBuilder
  ) {
    this.aiPromptForm = this.fb.group({
      prompt: ['', [Validators.required, Validators.minLength(1)]],
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['showModal'] && changes['showModal'].currentValue && this.ticket) {
      this.initializeAI();
    }
  }

  trackByIndex(index: number, item: any): number {
    return index;
  }

  onEnterKey(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (keyboardEvent.key === 'Enter' && !keyboardEvent.shiftKey) {
      event.preventDefault();
      if (this.aiPromptForm.valid && !this.isAILoading) {
        this.sendFollowUpPrompt();
      }
    }
  }

  formatMessage(content: string): string {
    if (!content) return '';
    
    // Sanitize and format the content
    let formatted = content
      // Escape HTML to prevent XSS
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      
      // Convert markdown-style formatting to HTML
      // Headers
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      
      // Bold and italic
      .replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      
      // Code blocks (multi-line)
      .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
      
      // Inline code
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      
      // Bullet points
      .replace(/^[\s]*[-*+]\s+(.*$)/gm, '<li>$1</li>')
      
      // Numbered lists
      .replace(/^[\s]*\d+\.\s+(.*$)/gm, '<li>$1</li>')
      
      // Line breaks
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>');
    
    // Wrap in paragraphs and handle lists
    formatted = '<p>' + formatted + '</p>';
    
    // Fix list formatting
    formatted = formatted
      .replace(/(<li>.*?<\/li>)/gs, (match) => {
        return '<ul>' + match + '</ul>';
      })
      .replace(/<\/ul>\s*<ul>/g, '')
      .replace(/<p><ul>/g, '<ul>')
      .replace(/<\/ul><\/p>/g, '</ul>')
      .replace(/<p><\/p>/g, '');
    
    return formatted;
  }

  initializeAI(): void {
    if (!this.ticket) return;
    
    this.aiChatHistory = [];
    this.aiError = '';
    this.isAILoading = true;
    this.aiPromptForm.reset();

    const initialPrompt = `
      Please provide a comprehensive analysis of this helpdesk ticket. Format your response using markdown for better readability:

      **Ticket Details:**
      - **ID:** ${this.ticket.id || 'N/A'}
      - **Title:** ${this.ticket.title || 'N/A'}
      - **Description:** ${this.ticket.description || 'No description provided'}
      - **Category:** ${this.ticket.category?.name || 'N/A'}
      - **Status:** ${this.ticket.status || 'N/A'}

      Please provide:
      1. **Issue Summary** - Brief overview of the problem
      2. **Potential Causes** - List possible root causes
      3. **Recommended Solutions** - Step-by-step resolution steps
      4. **Prevention Tips** - How to avoid this issue in the future

      Use bullet points, numbered lists, and **bold text** for emphasis where appropriate.
    `;

    this.geminiService.getTicketSuggestion({
      ...this.ticket,
      description: initialPrompt
    }).subscribe({
      next: (suggestion) => {
        this.aiChatHistory.push({ role: 'ai', content: suggestion });
        this.isAILoading = false;
      },
      error: (err) => {
        this.aiError = err.message || 'Failed to load AI analysis. Please try again.';
        this.isAILoading = false;
      },
    });
  }

  sendFollowUpPrompt(): void {
    if (this.aiPromptForm.invalid || !this.ticket) return;

    const prompt = this.aiPromptForm.get('prompt')?.value.trim();
    if (!prompt) return;

    this.aiChatHistory.push({ role: 'user', content: prompt });
    this.aiPromptForm.reset();
    this.isAILoading = true;
    this.aiError = '';

    const conversationContext = this.aiChatHistory
      .slice(0, -1) // Exclude the just-added user message
      .map((msg) => `**${msg.role === 'user' ? 'User' : 'AI'}:** ${msg.content}`)
      .join('\n\n');

    const followUpPrompt = `
      You are a technical support assistant. The user has asked a follow-up question regarding a helpdesk ticket. 
      
      **Ticket Details:**
      - **Title:** ${this.ticket.title || 'N/A'}
      - **Description:** ${this.ticket.description || 'No description provided'}
      - **Category:** ${this.ticket.category?.name || 'N/A'}
      - **Status:** ${this.ticket.status || 'N/A'}

      **Previous Conversation:**
      ${conversationContext}

      **User's Follow-Up Question:**
      ${prompt}

      **Instructions:**
      - Provide a clear, concise, and practical response
      - Use markdown formatting for better readability
      - Use **bold text** for important points
      - Use bullet points or numbered lists when listing steps or multiple points
      - Keep the response brief but actionable
      - Reference the conversation context when relevant
    `;

    this.geminiService.getTicketSuggestion({
      ...this.ticket,
      description: followUpPrompt,
    }).subscribe({
      next: (response) => {
        this.aiChatHistory.push({ role: 'ai', content: response });
        this.isAILoading = false;
      },
      error: (err) => {
        this.aiError = err.message || 'Failed to process follow-up question. Please try again.';
        this.isAILoading = false;
      },
    });
  }
}