import { Suspense } from "react";
import { Smartphone, Heart } from "lucide-react";
import SimulatorClient from "../components/SimulatorClient";
import FaqSection from "../components/FaqSection";
import SiteFooter from "../components/SiteFooter";
import { version, RECOMMENDED_PLANS } from "../data/plans";
import { Jump } from "../components/Jump";
export default function Page() {
  return (
    <>
      <header>
        <div className="row">
          <b>
            <span className="brand">
              <Smartphone />
              <Heart size={10} fill="currentColor" />
            </span>{" "}
            SIMくらべ
          </b>
          <small>料金確認日　{version}</small>
        </div>
      </header>
      <main>
        <div className="disclosure">
          <small>
            {RECOMMENDED_PLANS.some(
              (p) => p.active && p.affiliateUrl?.startsWith("https://"),
            )
              ? "【PR】本ページには広告が含まれています"
              : "現在、広告リンクはありません"}
          </small>
          <Jump to="guide">広告方針・お問い合わせ</Jump>
        </div>
        <div className="intro">
          <div>
            <h1>
              スマホ代、<em>いくら変わる？</em>
            </h1>
            <p>格安SIM・スマホ料金の乗り換えシミュレーター</p>
          </div>
          <svg
            className="bunny"
            viewBox="0 0 240 155"
            aria-hidden="true"
            fill="white"
            stroke="#795c70"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <ellipse
              cx="128"
              cy="139"
              rx="91"
              ry="9"
              stroke="none"
              fill="#e7cced"
              opacity=".6"
            />
            <path d="M84 72C53 4 91-14 108 60L128 58C137-16 178 3 153 68C201 99 167 134 118 134C61 134 42 99 84 72Z" />
            <path
              d="M92 54Q79 12 98 53M138 51Q151 10 145 54"
              stroke="#ffb3c5"
              strokeWidth="6"
            />
            <g fill="#725261" stroke="none">
              <ellipse cx="96" cy="90" rx="4" ry="5" />
              <ellipse cx="140" cy="90" rx="4" ry="5" />
              <ellipse cx="82" cy="101" rx="10" ry="5" fill="#ffbdce" />
              <ellipse cx="152" cy="101" rx="10" ry="5" fill="#ffbdce" />
            </g>
            <path d="M110 97Q113 104 118 97Q123 104 126 97" fill="none" />
            <path
              d="M30 139C10 137 17 110 38 116C42 91 72 91 79 116C93 108 110 119 112 130C137 104 151 125 157 117C172 86 203 97 205 119C228 109 234 137 211 139Z"
              stroke="#e5c4dc"
            />
            <g transform="rotate(9 119 122)">
              <rect
                x="100"
                y="108"
                width="39"
                height="35"
                rx="7"
                fill="#ffa7bc"
              />
              <path
                d="M119 134C97 119 117 115 119 123C125 113 139 122 119 134Z"
                stroke="none"
              />
            </g>
            <ellipse cx="97" cy="131" rx="11" ry="9" />
            <ellipse cx="143" cy="131" rx="11" ry="9" />
            <path
              d="M41 57L45 69L56 73L45 77L41 89L37 77L26 73L37 69ZM194 16L197 25L206 28L197 31L194 40L191 31L182 28L191 25Z"
              fill="#ffd782"
              stroke="#e9ac56"
              strokeWidth="2"
            />
            <path
              d="M192 80C155 61 182 42 191 58C203 36 225 57 192 80Z"
              fill="#ff9bb4"
              stroke="none"
            />
          </svg>
        </div>
        <Suspense fallback={<p>試算条件を読み込み中…</p>}>
          <SimulatorClient />
        </Suspense>
        <FaqSection />
        <SiteFooter />
      </main>
    </>
  );
}
