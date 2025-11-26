export enum Language {
  EN = 'EN',
  BN = 'BN'
}

export enum Theme {
  LIGHT = 'light',
  DARK = 'dark'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; // base64
  isAudio?: boolean; // if response was spoken
  timestamp: number;
}

export interface Translation {
  title: string;
  subtitle: string;
  builtBy: string;
  nav: {
    home: string;
    chat: string;
    vision: string;
    audio: string;
    farmer: string;
    about: string;
  };
  actions: {
    send: string;
    record: string;
    stop: string;
    upload: string;
    analyzing: string;
    thinking: string;
    listening: string;
    clear: string;
  };
  home: {
    welcome: string;
    tagline: string;
    cardChat: string;
    cardVision: string;
    cardAudio: string;
    cardFarmer: string;
  };
  farmer: {
    title: string;
    cropAdvice: string;
    pestControl: string;
    soilHealth: string;
    irrigation: string;
    placeholder: string;
  };
}

// Augment window for Web Speech API and Web Audio API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
    webkitAudioContext: any;
  }
}