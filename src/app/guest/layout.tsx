import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Guest Portal",
  description: "Look up your Crown & Crest booking with your reference number and name.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
