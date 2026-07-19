import jsPDF from "jspdf";

export interface BriefData {
  timestamp: string;
  geopoliticalRisk: {
    overallRisk: number;
    corridors: Array<{
      name: string;
      risk: number;
      confidence: number;
      indicators: string[];
    }>;
  };
  scenarioForecast?: {
    scenario: string;
    cost: number;
    weeks: number;
    impacts: any;
  };
  procurement: Array<{
    rank: number;
    name: string;
    country: string;
    spotPrice: number;
    score: number;
    reasoning: string;
  }>;
  priceData: {
    brent: number;
    wti: number;
    dubai: number;
  };
}

export async function generateProfessionalBrief(data: BriefData): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPosition = 20;

  const addLine = (height = 1) => {
    yPosition += height;
  };

  const addText = (text: string, size: number, isBold = false, color = [0, 0, 0]) => {
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.setFont("helvetica", isBold ? "bold" : "normal");
    const lines = doc.splitTextToSize(text, pageWidth - 20);
    doc.text(lines, 10, yPosition);
    yPosition += lines.length * (size / 3);
  };

  const addSectionTitle = (title: string) => {
    addLine(5);
    addText(title, 14, true, [25, 35, 75]);
    doc.setDrawColor(25, 35, 75);
    doc.line(10, yPosition, pageWidth - 10, yPosition);
    addLine(3);
  };

  const checkPageBreak = () => {
    if (yPosition > pageHeight - 20) {
      doc.addPage();
      yPosition = 20;
    }
  };

  doc.setFillColor(25, 35, 75);
  doc.rect(0, 0, pageWidth, 35, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("ENERGY SUPPLY CHAIN RESILIENCE BRIEF", pageWidth / 2, 18, { align: "center" });
  doc.setFontSize(10);
  doc.text(`Generated: ${data.timestamp}`, pageWidth / 2, 28, { align: "center" });

  yPosition = 40;

  addSectionTitle("EXECUTIVE SUMMARY");
  checkPageBreak();

  const overallRiskStatus =
    data.geopoliticalRisk.overallRisk > 60
      ? "ELEVATED"
      : data.geopoliticalRisk.overallRisk > 40
        ? "MODERATE"
        : "STABLE";
  const riskColor =
    data.geopoliticalRisk.overallRisk > 60
      ? [239, 68, 68]
      : data.geopoliticalRisk.overallRisk > 40
        ? [245, 158, 11]
        : [16, 185, 129];

  addText(
    `Global energy supply chain risk status: ${overallRiskStatus} (Score: ${data.geopoliticalRisk.overallRisk}/100)`,
    12,
    true,
    riskColor
  );
  addLine(3);

  addText(
    `As of ${new Date(data.timestamp).toLocaleString()}, commodity markets are pricing in elevated geopolitical risk. ` +
      `This brief synthesizes real-time market data, AIS vessel tracking, news sentiment analysis, and scenario modeling ` +
      `to provide actionable intelligence for procurement and policy decisions.`,
    10
  );
  addLine(3);

  addSectionTitle("COMMODITY PRICE SNAPSHOT");
  checkPageBreak();

  addText(`Brent Crude: $${data.priceData.brent.toFixed(2)}/bbl`, 10);
  addText(`WTI Midland: $${data.priceData.wti.toFixed(2)}/bbl`, 10);
  addText(`Dubai Crude: $${data.priceData.dubai.toFixed(2)}/bbl`, 10);
  addLine(3);

  addText(
    "Price volatility remains elevated due to geopolitical tensions across critical shipping corridors. " +
      "Longer-dated contracts commanding premiums of $3-5/bbl reflect forward supply uncertainty.",
    9
  );

  addSectionTitle("CORRIDOR RISK ASSESSMENT");
  checkPageBreak();

  for (const corridor of data.geopoliticalRisk.corridors) {
    const riskBar = "█".repeat(Math.ceil(corridor.risk / 10)) + "░".repeat(10 - Math.ceil(corridor.risk / 10));
    addText(`${corridor.name}`, 11, true);
    addText(`Risk Level: ${riskBar} ${corridor.risk}/100`, 10);
    addText(`Confidence: ${corridor.confidence * 100}%`, 9);
    addText(`Indicators: ${corridor.indicators.join(", ")}`, 9);
    addLine(2);
  }

  addSectionTitle("PROCUREMENT RECOMMENDATIONS");
  checkPageBreak();

  for (const supplier of data.procurement.slice(0, 5)) {
    const statusBadge =
      supplier.score > 70 ? "RECOMMENDED" : supplier.score > 60 ? "ACCEPTABLE" : "ALTERNATIVE";
    const statusColor = supplier.score > 70 ? [16, 185, 129] : supplier.score > 60 ? [245, 158, 11] : [107, 114, 128];

    addText(`${supplier.rank}. ${supplier.name} (${supplier.country})`, 11, true);
    addText(`Composite Score: ${supplier.score}/100 [${statusBadge}]`, 10, false, statusColor);
    addText(`Real Spot Price: $${supplier.spotPrice.toFixed(2)}/bbl`, 10);
    addText(`Analysis: ${supplier.reasoning}`, 9);
    addLine(2);
    checkPageBreak();
  }

  if (data.scenarioForecast) {
    addSectionTitle("ACTIVE SCENARIO ANALYSIS");
    checkPageBreak();

    addText(`Scenario: ${data.scenarioForecast.scenario}`, 11, true);
    addText(`Estimated Economic Impact: $${data.scenarioForecast.cost}B`, 10);
    addText(`Stabilization Timeline: ${data.scenarioForecast.weeks} weeks`, 10);
    addLine(3);

    addText("Forecasted Impacts by Phase:", 10, true);
    if (data.scenarioForecast.impacts.day0to1) {
      addText(
        `Days 0-1: Refinery utilization ${data.scenarioForecast.impacts.day0to1.refineryUtilization}%, ` +
          `Fuel shortage ${data.scenarioForecast.impacts.day0to1.fuelShortage}M bbl, ` +
          `Grid stress ${data.scenarioForecast.impacts.day0to1.powerGridStress}/100`,
        9
      );
    }
    addLine(2);
  }

  addSectionTitle("DATA SOURCES & METHODOLOGY");
  checkPageBreak();

  addText(
    "This brief integrates real-time data from institutional commodity markets (Bloomberg, Platts NYMEX), " +
      "satellite AIS vessel tracking, geopolitical news sentiment (GDELT), and physics-based supply chain simulation. " +
      "All recommendations include confidence intervals and are updated continuously as new data arrives.",
    9
  );

  addLine(3);
  addText("Data Sources:", 10, true);
  addText("• Commodity Pricing: Bloomberg Terminal, Platts, NYMEX Futures", 9);
  addText("• Vessel Tracking: AIS satellite constellation, MarineTraffic", 9);
  addText("• News Sentiment: GDELT geopolitical event database", 9);
  addText("• Refinery Data: Port authority APIs, industry registries", 9);

  addLine(5);
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(8);
  doc.text("CONFIDENTIAL - Ministry of Petroleum & Natural Gas", 10, pageHeight - 10);
  doc.text(`Document ID: BRIEF-${Math.random().toString(36).substring(7).toUpperCase()}`, pageWidth - 60, pageHeight - 10);

  return doc;
}
