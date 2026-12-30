export function storyHref(text: string) {
  const value = text.toLowerCase();
  if (value.includes("трениров") || value.includes("приём") || value.includes("добав")) return "/body";
  if (value.includes("систем")) return "/";
  if (value.includes("ранг")) return "/quests";
  if (value.includes("человек") || value.includes("контакт")) return "/crm";
  if (value.includes("баланс") || value.includes("подписк")) return "/finance";
  if (value.includes("модел") || value.includes("разбор") || value.includes("решени")) return "/drill";
  if (value.includes("памят") || value.includes("мысл") || value.includes("глав") || value.includes("захват")) {
    return "/notes";
  }
  return "/quests";
}

export function entityHref(
  id: string,
  notes: { id: string }[],
  models: { id: string }[],
  contacts: { id: string }[],
) {
  if (notes.some((item) => item.id === id)) return "/notes";
  if (models.some((item) => item.id === id)) return "/models";
  if (contacts.some((item) => item.id === id)) return "/crm";
  return "/graph";
}
