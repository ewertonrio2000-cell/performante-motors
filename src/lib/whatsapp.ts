export const WHATSAPP_NUMBER = '5521997221195'
export const PHONE_DISPLAY = '(21) 99722-1195'
export const PHONE_LANDLINE = '(21) 3795-0600'

export function whatsappUrl(message?: string) {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function vehicleWhatsappMessage(args: { brand: string; model: string; year: number; price: number }) {
  return `Olá! Tenho interesse no ${args.brand} ${args.model} ${args.year} anunciado por R$ ${args.price.toLocaleString('pt-BR')}. Poderia me passar mais informações?`
}
