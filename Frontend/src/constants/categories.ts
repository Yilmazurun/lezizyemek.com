export const CATEGORIES = [
  "Çorba",
  "Ana Yemek",
  "Tatlı",
  "Salata",
  "Meze",
  "İçecek",
  "Kahvaltı",
  "Atıştırmalık",
  "Hamur İşi",
  "Diğer"
] as const

export type Category = typeof CATEGORIES[number]

