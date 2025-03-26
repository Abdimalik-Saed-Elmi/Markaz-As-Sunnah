export const API = process.env.NEXT_PUBLIC_DOMAINAPI && process.env.NODE_ENV === "production"
  ? process.env.NEXT_PUBLIC_DOMAINAPI
  : process.env.NEXT_PUBLIC_LOCALAPI;
