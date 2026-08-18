export function money(value:number,currency='USD'){return new Intl.NumberFormat('es-ES',{style:'currency',currency}).format(value)}
export function slugify(value:string){return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}
