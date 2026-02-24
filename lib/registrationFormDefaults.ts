/**
 * Default values for registration forms (Student, Teacher, Parent).
 * Use to avoid undefined -> controlled input warnings and to have a single place for defaults.
 */
export const addressDefaults = {
  addressRegion: "",
  addressDistrict: "",
  addressNeighborhood: "",
};

export const clanDefaults = {
  clanName: "",
  clanSub: "",
  clanLineage: "",
};

export const guarantorDefaults = {
  hasGuarantor: false,
  guarantorName: "",
  guarantorPhone: "",
  guarantorRelationship: "",
  guarantorAddress: "",
  guarantorIdNumber: "",
};

export const attachmentDefaults = {
  medicalCertificateUrl: "",
  identityDocUrl: "",
  identityDocType: undefined as string | undefined,
  otherAttachments: [] as { label: string; url: string }[],
};

export const registrationOptionalDefaults = {
  ...addressDefaults,
  ...clanDefaults,
  ...guarantorDefaults,
  ...attachmentDefaults,
};

export type RegistrationOptionalKeys = keyof typeof registrationOptionalDefaults;
