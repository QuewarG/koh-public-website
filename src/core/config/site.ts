const loginUrl = import.meta.env.VITE_SIMON_LOGIN_URL?.trim();
const contactUrl = import.meta.env.VITE_CONTACT_URL?.trim();

export const siteConfig = {
  brand: 'KOH',
  slogan: 'Kill out hurry',
  product: 'SIMON Suite',
  loginUrl: loginUrl || 'https://www.rapilicores.org/login',
  contactUrl: contactUrl || '',
};
