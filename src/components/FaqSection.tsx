const items = [
  [
    "電話番号はそのまま使える？",
    "MNPを利用すると、通常は電話番号を引き継げます。現在の回線を先に解約せず、名義や転入先の手続き条件を確認してください。",
  ],
  [
    "解約金・違約金はかかる？",
    "契約時期や利用期間によって異なります。端末の残債や自宅回線の工事費残額も契約先のマイページで確認してください。",
  ],
  [
    "格安SIMにすると通信速度は遅くなる？",
    "回線やエリア、時間帯で変わります。昼休みなどの混雑時や容量超過時に速度が低下することがあります。",
  ],
];
export default function FaqSection() {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: items.map(([name, text]) => ({
        "@type": "Question",
        name,
        acceptedAnswer: { "@type": "Answer", text },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "スマホ料金・格安SIM 乗り換え節約シミュレーター",
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: 0, priceCurrency: "JPY" },
    },
  ];
  return (
    <section className="panel">
      <h2>よくある質問</h2>
      {items.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replaceAll("<", "\\u003c"),
        }}
      />
    </section>
  );
}
