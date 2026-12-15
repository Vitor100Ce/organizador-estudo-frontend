export const duration = (seconds = 0) => `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}min`
export const dateLabel = (date) => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' }).format(new Date(`${String(date).slice(0, 10)}T12:00:00`))
