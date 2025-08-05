export const BANK_LOGOS = {
  'GTBank': require('@/assets/images/banks/gtbank.png'),
  'Access Bank': require('@/assets/images/banks/access-bank.png'),
  'First Bank': require('@/assets/images/banks/first-bank.png'),
  'Zenith Bank': require('@/assets/images/banks/zenith-bank.png'),
  'UBA': require('@/assets/images/banks/uba.png'),
  'Fidelity Bank': require('@/assets/images/banks/fidelity-bank.png'),
  // Add more banks as needed
};

export const getBankLogo = (bankName: string) => {
  return BANK_LOGOS[bankName as keyof typeof BANK_LOGOS] || null;
};
