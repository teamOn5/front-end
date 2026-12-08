import { SignupHeading } from "@/components/shared/auth/signup/SignupHeading";
import { SignupForm } from "@/components/shared/auth/signup/SignupForm";

export const metadata = { title: "판매자 회원가입 | LIVE PICK" };

/** /seller/signup — 셀러 가입 (role=SELLER 고정, 성공 후 입점 신청 /seller/apply) */
export default function SellerSignupPage() {
  return (
    <div className="mx-auto w-full max-w-[748px] px-4 py-10 sm:py-12">
      <SignupHeading role="SELLER" />
      <SignupForm role="SELLER" />
    </div>
  );
}
