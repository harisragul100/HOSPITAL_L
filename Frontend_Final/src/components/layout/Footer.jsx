import { HOSPITAL } from "@/utils/constants";

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white px-6 py-5 text-center text-sm text-gray-500">
      © {new Date().getFullYear()} {HOSPITAL.name}. Emergency helpline {HOSPITAL.emergency}
    </footer>
  );
}
