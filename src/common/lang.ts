export type Lang = 'nl' | 'en';
export function parseLang(value?: string): Lang {
    return value === 'en' ? 'en' : 'nl';
}
