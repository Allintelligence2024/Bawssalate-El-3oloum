// Coordonnées paiement Pass Bac — valeurs réelles existantes du dépôt uniquement.
// Ne jamais inventer de CCP/RIP/titulaire. Si vide, l'UI affiche un fallback honnête.

export const PASS_BAC_PAIEMENT = {
  // CCP/RIP/titulaire : non renseignés dans le dépôt (laisser vide, ne pas inventer).
  ccp: '',
  rip: '',
  titulaire: '',
  // Numéro WhatsApp réel existant (support).
  whatsappTel: '213778868729',
} as const;

export function aCoordsBaridiMob(): boolean {
  return Boolean(PASS_BAC_PAIEMENT.ccp || PASS_BAC_PAIEMENT.rip || PASS_BAC_PAIEMENT.titulaire);
}

export function lienWhatsAppAvecTexte(message: string): string {
  return `https://wa.me/${PASS_BAC_PAIEMENT.whatsappTel}?text=${encodeURIComponent(message)}`;
}
