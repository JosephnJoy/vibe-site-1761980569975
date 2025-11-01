import type { CoreModel, Zone, Application, Workflow } from '../types';

export const cores: CoreModel[] = [
  { id: 'gemini', name: 'Gemini' },
  { id: 'gpt', name: 'GPT' },
  { id: 'claude', name: 'Claude' },
  { id: 'grok', name: 'Grok' },
  { id: 'llama', name: 'Llama' },
];

export const zones: Zone[] = [
  { id: 'coding', name: 'Coding & Development', color: '#00A9FF' },
  { id: 'productivity', name: 'Office Productivity', color: '#FFB800' },
  { id: 'collaboration', name: 'Meeting & Collaboration', color: '#FF4D4D' },
  { id: 'knowledge', name: 'Knowledge Mgt. & Analysis', color: '#AD00FF' },
  { id: 'presentation', name: 'Presentation & Storytelling', color: '#00E096' },
  { id: 'creative', name: 'Visual & Creative', color: '#FF00C7' },
  { id: 'music', name: 'Music & Audio', color: '#FF7A00' },
  { id: 'automation', name: 'Automation & Integration', color: '#33D4FF' },
];

export const applications: Application[] = [
  // Coding & Development
  { id: 'vscode', name: 'VSCode + Copilot', size: 30, zones: ['coding'], core: 'gpt', description: "Code editor with AI-powered code completion and assistance." },
  { id: 'cursor', name: 'Cursor', size: 22, zones: ['coding'], core: 'gpt', description: "An AI-first code editor for faster development." },
  { id: 'ollama', name: 'Ollama', size: 18, zones: ['coding'], core: 'llama', description: "Run large language models locally on your own machine." },
  { id: 'windsurf', name: 'Windsurf', size: 20, zones: ['coding'], core: 'grok', description: "Specialized AI IDE for advanced coding tasks." },
  { id: 'g-ai-studio', name: 'Google AI Studio', size: 28, zones: ['coding'], core: 'gemini', description: "A web-based tool for prototyping with Gemini models." },

  // Office Productivity
  { id: 'm365', name: 'Microsoft 365 Copilot', size: 40, zones: ['productivity', 'collaboration', 'knowledge'], core: 'gpt', description: "AI assistant integrated into Microsoft Office apps like Word, Excel, and Teams." },
  { id: 'gemini-workspace', name: 'Gemini for Workspace', size: 38, zones: ['productivity', 'collaboration'], core: 'gemini', description: "Google's AI integrated into Docs, Sheets, Meet, and Gmail." },
  { id: 'notion', name: 'Notion AI', size: 36, zones: ['knowledge', 'collaboration'], core: 'gpt', description: "Connected workspace with integrated AI for summarizing, writing, and organizing." },
  { id: 'gas', name: 'Google Apps Script', size: 22, zones: ['productivity', 'automation'], core: 'gemini', description: "Cloud-based JavaScript platform to build integrations for Google Workspace." },

  // Meeting & Collaboration
  { id: 'felo', name: 'Felo', size: 25, zones: ['collaboration', 'knowledge'], core: 'gpt', description: "Real-time transcription and translation for meetings." },

  // Knowledge Management & Analysis
  { id: 'notebooklm', name: 'NotebookLM', size: 28, zones: ['knowledge'], core: 'gemini', description: "Research and writing assistant that uses your source documents." },
  { id: 'napkin', name: 'Napkin', size: 20, zones: ['knowledge'], core: 'gpt', description: "Collect and connect ideas, creating a network of knowledge." },
  { id: 'perplexity', name: 'Perplexity', size: 30, zones: ['knowledge'], core: 'custom', description: "An AI search engine and conversational answer tool." },

  // Presentation & Storytelling
  { id: 'gamma', name: 'Gamma', size: 26, zones: ['presentation'], core: 'gpt', description: "Create polished presentations, documents, and webpages with AI." },
  { id: 'tome', name: 'Tome', size: 24, zones: ['presentation', 'creative'], core: 'gpt', description: "AI-powered storytelling format for presentations and narratives." },

  // Visual & Creative
  { id: 'midjourney', name: 'Midjourney', size: 32, zones: ['creative'], core: 'custom', description: "Generative AI for creating high-quality images from text prompts." },
  { id: 'figma-ai', name: 'Figma AI', size: 27, zones: ['creative'], core: 'custom', description: "AI tools integrated into Figma to accelerate UI/UX design." },
  { id: 'canva', name: 'Canva', size: 35, zones: ['creative', 'presentation', 'productivity'], core: 'gpt', description: "Online design platform with AI features for visuals, documents, and presentations." },
  { id: 'runway', name: 'Runway', size: 30, zones: ['creative'], core: 'custom', description: "AI video generation and editing platform for creators." },

  // Automation & Integration
  { id: 'make', name: 'Make.ai', size: 25, zones: ['automation'], core: 'gpt', description: "Visual platform for automating workflows and connecting apps." },
  { id: 'n8n', name: 'n8n', size: 25, zones: ['automation'], core: 'custom', description: "Open-source workflow automation tool for technical users." },
  { id: 'line-oa', name: 'Line OA', size: 24, zones: ['automation'], core: 'custom', description: "Business account for Line messenger with automated response features." },
  
  // Music & Audio
  { id: 'suno', name: 'Suno', size: 28, zones: ['music'], core: 'custom', description: "AI music generator that creates songs with vocals from text prompts." },
  { id: 'lyria', name: 'Google Lyria', size: 26, zones: ['music'], core: 'gemini', description: "Google's advanced generative music model for creating rich, high-quality music." },
  { id: 'elevenlabs', name: 'ElevenLabs', size: 29, zones: ['music'], core: 'custom', description: "AI voice generator and text-to-speech platform for realistic voiceovers." },
  { id: 'aiva', name: 'AIVA', size: 24, zones: ['music'], core: 'custom', description: "An AI music composer for creating original soundtracks and emotional themes." },
];

export const workflows: Workflow[] = [
  { 
    id: 'w1', 
    name: 'Meeting to Report Workflow', 
    steps: ['felo', 'notebooklm', 'gamma'] 
  },
  {
    id: 'w2',
    name: 'Design & Present Workflow',
    steps: ['figma-ai', 'tome', 'canva']
  },
  {
    id: 'w3',
    name: 'Generative Media Workflow',
    steps: ['midjourney', 'runway']
  }
];