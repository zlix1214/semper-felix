export const formatDate = (iso: string) => iso.replaceAll("-", ".");
export const formatShortDate = (iso: string) => iso.slice(5).replace("-", ".");
