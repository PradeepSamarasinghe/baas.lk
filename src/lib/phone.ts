export function normalizeSriLankanPhone(value: string): string | null {
  const phone = value.trim().replace(/[\s()-]/g, "");

  if (/^07\d{8}$/.test(phone)) {
    return `+94${phone.slice(1)}`;
  }

  if (/^947\d{8}$/.test(phone)) {
    return `+${phone}`;
  }

  if (/^\+947\d{8}$/.test(phone)) {
    return phone;
  }

  return null;
}
