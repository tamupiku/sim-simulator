import type { Metadata } from "next";
import "@fontsource-variable/noto-sans-jp";
import "./globals.css";
import { configuredSite } from "../lib/share";
const title = "スマホ料金・格安SIM 乗り換え節約シミュレーター";
const description =
  "毎月の使用量と通話に合わせて、初期費用を含む初年度と3年間の料金を比較。";
const url = configuredSite(process.env.NEXT_PUBLIC_SITE_URL);
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, locale: "ja_JP", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
