/** The demo signs shoppers in by email. */
export type UsersUserLogin = { type: "email"; value: string };

/** The API models both credential types. This demo uses `otp` only. */
export type UsersUserPassword =
  | { type: "otp"; value: string }
  | { type: "password"; value: string };

export type UsersOtpPassword = { value: string };

export type UsersTokenType = "auth" | "registration";
export type UsersToken = { value: string; tokenType: UsersTokenType; expiresAt: string };

export type UserContactVerificationStatus = "unnecessary" | "unverified" | "verified";
export type UserContact =
  | { type: "email"; value: string; verificationStatus: UserContactVerificationStatus }
  | { type: "phone"; value: string; verificationStatus: UserContactVerificationStatus };

export type UserModel = {
  id: string;
  login: UsersUserLogin;
  name: { firstName?: string | null; lastName?: string | null };
  birthDate?: string | null;
  contacts: UserContact[];
};

export type GetUserResponse = { user: UserModel };

export type UserNotificationMethod = "sms" | "push" | "email";
export type UserNotification = { method: UserNotificationMethod; enabled: boolean };
export type UserSettingsModel = {
  notifications: { promotions: UserNotification[]; transactions: UserNotification[] };
};

export type GetUserSettingsResponse = { settings: UserSettingsModel };

export type CreateUserPhone = { value: string; otp?: UsersOtpPassword | null };
export type CreateUserRequest = {
  firstName: string;
  lastName: string;
  /** Required only in specific stores. */
  medicalId?: string | null;
  birthDate: string;
  phone?: CreateUserPhone | null;
};

/** Auth token replacing the registration token once the account is created. */
export type CreateUserResponse = { userId: string; token: UsersToken };

/** `contact` meaning depends on current token state — see useSendOtp's docstring. */
export type SendUserOtpContact =
  | { type: "email"; value: string }
  | { type: "phone"; value: string };
/** Specify the purpose explicitly: a contact alone does not identify the OTP flow. */
export type SendUserOtpPurpose = "authorization" | "phoneNumberVerification" | "setPassword";
export type SendUserOtpRequest = { contact: SendUserOtpContact; purpose: SendUserOtpPurpose };
/** A resend gate, not the code's own lifetime. */
export type SendUserOtpResponse = { expiresAt: string };

export type SignInRequest = { login: UsersUserLogin; password: UsersUserPassword };
export type SignInResponse = { token: UsersToken; userId: string };

/** OTP must be requested against the account's verified email — a code sent elsewhere fails. */
export type DeleteUserRequest = { otp: UsersOtpPassword };

export type IntrospectResponse = { userId?: string | null };
