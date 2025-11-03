export const speakText = (text: string, lang: string = 'pt-BR'): void => {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  } else {
    console.warn('Speech Synthesis not supported in this browser');
  }
};

export const announceTicket = (ticketNumber: string, deskNumber: number): void => {
  const text = `Senha ${ticketNumber}, Guichê ${deskNumber}`;
  speakText(text);
};

export const stopSpeaking = (): void => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};
