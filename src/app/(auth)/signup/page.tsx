import { SignupHeading } from "@/components/shared/auth/signup/SignupHeading";
import { SignupForm } from "@/components/shared/auth/signup/SignupForm";

export const metadata = { title: "회원가입 | LIVE PICK" };

/** /signup — 구매자 가입 (role=MEMBER 고정, 성공 후 스토어 홈) */
export default function SignupPage() {
  return (
    <div className="mx-auto w-full max-w-[748px] px-4 py-10 sm:py-12">
      <SignupHeading role="MEMBER" />
      <SignupForm role="MEMBER" />
    </div>
  );
}
