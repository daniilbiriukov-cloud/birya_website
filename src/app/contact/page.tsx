import type { Metadata } from "next";
import { ContactSection } from "@/components/contact/ContactSection";

export const metadata: Metadata = {
  title: "Contact — Start a Conversation",
  description: "Tell BIRYA about your business, your systems or a process you would like to improve.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return <ContactSection as="h1" eager page />;
}
