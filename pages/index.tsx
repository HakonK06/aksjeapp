import React, { useState, useMemo } from "react";
import yahooFinance from "yahoo-finance2";

export default function Home() {
  const [ticker, setTicker] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  async function fetchStock(t) {
    const quote = await yahooFinance.quote(t);
    const summary = await yahooFinance.quoteSummary(t, { modules: ["summaryProfile", "financialData", "price", "defaultKeyStatistics", "summaryDetail"] });

    return {
      ticker: t.toUpperCase(),
      name: summary.price?.longName || quote.shortName || t,
      sector: summary.summaryProfile?.sector || "-",
      description: summary.summaryProfile?.longBusinessSummary || "-",
      price: summary.price?.regularMarketPrice || 0,
      targetPrice: summary.financialData?.targetMeanPrice || 0,
      recommendationMean: summary.financialData?.recommendationMean || 3,
      metrics: {
        pe: summary.summaryDetail?.trailingPE || 0,
        pb: summary.defaultKeyStatistics?.priceToBook || 0,
        eps: summary.defaultKeyStatistics?.trailingEps || 0,
        ebitda: summary.financialData?.ebitda?.raw || 0,
        debt: summary.financialData?.totalDebt?.raw || 0,
        cash: summary.financialData?.totalCash?.raw || 0,
      }
    };
  }

  async function handleSearch() {
    setLoading(true);
    try {
      const res = await fetchStock(ticker || "AAPL");
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const oppside = useMemo(() => {
    if (!data) return 0;
    return ((data.targetPrice - data.price) / data.price) * 100;
  }, [data]);

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>Aksjeapp 📈</h1>
      <input
        placeholder="Skriv inn ticker (f.eks. AAPL)"
        value={ticker}
        onChange={(e) => setTicker(e.target.value)}
        style={{ marginRight: "1rem" }}
      />
      <button onClick={handleSearch} disabled={loading}>
        {loading ? "Henter..." : "Søk"}
      </button>

      {data && (
        <div style={{ marginTop: "2rem" }}>
          <h2>{data.name} ({data.ticker})</h2>

          <p>Sektor: {data.sector}</p>
          <p>{data.description}</p>
          <p><strong>Kurs:</strong> {data.price}</p>
          <p><strong>Kursmål:</strong> {data.targetPrice} ({oppside.toFixed(1)}% oppside)</p>
          <p><strong>Anbefaling (1=Kjøp, 5=Selg):</strong> {data.recommendationMean}</p>
        </div>
      )}
    </div>
  );
}
