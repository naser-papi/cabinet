export function normalizePhone(input: string) {
  const persian = "۰۱۲۳۴۵۶۷۸۹";
  const arabic = "٠١٢٣٤٥٦٧٨٩";
  const folded = input.replace(/[۰-۹٠-٩]/g, (char) => {
    const fromPersian = persian.indexOf(char);
    if (fromPersian >= 0) return String(fromPersian);
    return String(arabic.indexOf(char));
  });

  let cleaned = folded.replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+98")) cleaned = `0${cleaned.slice(3)}`;
  else if (cleaned.startsWith("0098")) cleaned = `0${cleaned.slice(4)}`;
  else if (cleaned.startsWith("98") && cleaned.length === 12) {
    cleaned = `0${cleaned.slice(2)}`;
  }
  return cleaned;
}

export function isMobile(value: string) {
  return /^09\d{9}$/.test(value);
}
