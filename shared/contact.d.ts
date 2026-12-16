export const eventTypes: string[]
export function cleanInput(name:string, raw:string): string
export function fieldError(name:string, raw:string): string
export function validateContact(data:unknown): {error:string;field?:string} | {values:Record<string,string>}
