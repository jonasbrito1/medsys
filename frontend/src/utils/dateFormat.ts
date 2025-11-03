/**
 * Utilitários para formatação de datas e horas em PT-BR (Horário de Brasília)
 */

/**
 * Formata data e hora completa
 * Exemplo: 23/10/2025 às 14:30
 */
export function formatDateTime(dateString: string | Date): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(date);
}

/**
 * Formata apenas a data
 * Exemplo: 23/10/2025
 */
export function formatDate(dateString: string | Date): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }).format(date);
}

/**
 * Formata apenas a hora
 * Exemplo: 14:30
 */
export function formatTime(dateString: string | Date): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(date);
}

/**
 * Formata data completa por extenso
 * Exemplo: 23 de outubro de 2025 às 14:30
 */
export function formatDateTimeFull(dateString: string | Date): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(date);
}

/**
 * Formata data por extenso sem hora
 * Exemplo: 23 de outubro de 2025
 */
export function formatDateFull(dateString: string | Date): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }).format(date);
}

/**
 * Formata data relativa (hoje, ontem, etc)
 * Exemplo: Hoje às 14:30, Ontem às 10:00, 21/10/2025 às 15:00
 */
export function formatDateTimeRelative(dateString: string | Date): string {
  const date = new Date(dateString);
  const now = new Date();

  // Ajustar para timezone de Brasília
  const dateInBrasilia = new Date(date.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const nowInBrasilia = new Date(now.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));

  const diffInDays = Math.floor(
    (nowInBrasilia.setHours(0, 0, 0, 0) - dateInBrasilia.setHours(0, 0, 0, 0)) / (1000 * 60 * 60 * 24)
  );

  const timeStr = formatTime(date);

  if (diffInDays === 0) {
    return `Hoje às ${timeStr}`;
  } else if (diffInDays === 1) {
    return `Ontem às ${timeStr}`;
  } else if (diffInDays === -1) {
    return `Amanhã às ${timeStr}`;
  } else {
    return formatDateTime(date);
  }
}

/**
 * Retorna a data/hora atual no formato ISO em timezone de Brasília
 */
export function nowInBrasilia(): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
}

/**
 * Calcula a diferença em dias entre duas datas
 */
export function daysDifference(date1: string | Date, date2: string | Date): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Formata duração em minutos para formato legível
 * Exemplo: 90 -> "1h 30min", 45 -> "45min"
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}min`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
}
