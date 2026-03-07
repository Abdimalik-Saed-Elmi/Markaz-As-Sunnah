import Link from "next/link";
import Image from "next/image";

export const metadata = {
  title: "Request Received | Support the Markaz",
  description: "Your standing order request has been received.",
};

export default function SupportSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: "#F5F7FA" }}>
      <div className="max-w-md w-full text-center">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-10">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ backgroundColor: "#DCFCE7" }}>
            <span className="text-4xl">✓</span>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: "#1D3B6C" }}>
            Request received
          </h1>
          <p className="text-gray-600 mt-3">
            Your standing order has been submitted. We will process it and contact you if needed.
          </p>
          <Link
            href="/"
            className="inline-block mt-8 px-8 py-3 rounded-xl font-semibold text-white shadow-md hover:shadow-lg transition-all"
            style={{ backgroundColor: "#2E7D32" }}
          >
            Back to home
          </Link>
        </div>
        <div className="flex justify-center mt-8">
          <Image src="/logo.jpeg" alt="RIDWAN FOUNDATION" width={40} height={40} className="rounded-lg opacity-80" />
        </div>
      </div>
    </div>
  );
}
