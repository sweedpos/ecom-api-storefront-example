import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@core/store/auth";
import { apiDelete, apiPost, storePath } from "../client";
import type {
  CreateUserRequest,
  CreateUserResponse,
  DeleteUserRequest,
  SendUserOtpRequest,
  SendUserOtpResponse,
  SignInRequest,
  SignInResponse,
} from "./models";

/**
 * Send the contact and purpose together. Sign-in uses email and `authorization`;
 * registration uses the registration token, phone and `phoneNumberVerification`.
 * Account actions use the signed-in shopper's verified email.
 */
export function useSendOtp() {
  return useMutation({
    mutationFn: (body: SendUserOtpRequest) =>
      apiPost<SendUserOtpResponse>(storePath("/users/send-otp"), body),
  });
}

/**
 * Both themes use the OTP credential and persist the returned token in `store/auth.ts`.
 */
export function useSignIn() {
  return useMutation({
    mutationFn: (body: SignInRequest) =>
      apiPost<SignInResponse>(storePath("/users/sign-in"), body),
    onSuccess: (data) => useAuth.getState().setToken(data.token, data.userId),
  });
}

/**
 * Registration. Response's token replaces whatever registration token preceded it — also
 * persisted here directly, same reasoning as `useSignIn`.
 */
export function useCreateUser() {
  return useMutation({
    mutationFn: (body: CreateUserRequest) =>
      apiPost<CreateUserResponse>(storePath("/users"), body),
    onSuccess: (data) => useAuth.getState().setToken(data.token, data.userId),
  });
}

export function useDeleteUser(userId: string) {
  return useMutation({
    mutationFn: (body: DeleteUserRequest) =>
      apiDelete<void>(storePath(`/users/${userId}`), body),
  });
}
