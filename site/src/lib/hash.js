// Empreinte FNV-1a 32 bits : évite d'écrire les réponses de l'escape game en clair dans le code.
// Ce n'est PAS une protection cryptographique (jeu côté client), juste anti-spoil.
export function empreinte (texte) {
  const normalise = texte.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  let h = 0x811c9dc5
  for (const c of normalise) {
    h ^= c.codePointAt(0)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}
