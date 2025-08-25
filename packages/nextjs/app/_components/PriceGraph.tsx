import React, { useState } from "react";
import TooltipInfo from "./TooltipInfo";
import { useTheme } from "next-themes";
import { Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { formatEther } from "viem";
import { ChartBarIcon } from "@heroicons/react/24/outline";
import { useScaffoldEventHistory, useScaffoldReadContract } from "~~/hooks/scaffold-eth";

const PriceGraph = () => {
  const [showRates, setShowRates] = useState(false);
  const { resolvedTheme } = useTheme();
  const isDarkMode = resolvedTheme === "dark";
  const strokeColor = isDarkMode ? "#ffffff" : "#000000";
  const yellowColor = "#f9a73e";
  const redColor = "#bf212f";
  const greenColor = "#82ca9d";

  const { data: ethPrice } = useScaffoldReadContract({
    contractName: "Oracle",
    functionName: "getETHUSDPrice",
  });
  const ethPriceInUSD = Number(formatEther(ethPrice || 0n));

  const { data: priceEvents, isLoading: isPriceLoading } = useScaffoldEventHistory({
    contractName: "DEX",
    eventName: "PriceUpdated",
    watch: true,
    blockData: true,
    transactionData: false,
    receiptData: false,
  });

  const { data: borrowRateUpdatedEvents, isLoading: isBorrowRateLoading } = useScaffoldEventHistory({
    contractName: "MyUSDEngine",
    eventName: "BorrowRateUpdated",
    watch: true,
    blockData: true,
    transactionData: false,
    receiptData: false,
  });

  const { data: savingsRateUpdatedEvents, isLoading: isSavingsRateLoading } = useScaffoldEventHistory({
    contractName: "MyUSDStaking",
    eventName: "SavingsRateUpdated",
    watch: true,
    blockData: true,
    transactionData: false,
    receiptData: false,
  });

  const isLoading =
    isPriceLoading ||
    isBorrowRateLoading ||
    isSavingsRateLoading ||
    !priceEvents ||
    !borrowRateUpdatedEvents ||
    !savingsRateUpdatedEvents;

  const combinedEvents = [
    ...(priceEvents || []),
    ...(borrowRateUpdatedEvents || []),
    ...(savingsRateUpdatedEvents || []),
  ];
  const sortedEvents = combinedEvents.sort((a, b) => Number(a.blockNumber - b.blockNumber));

  type DataPoint = {
    blockNumber: number;
    price: number;
    borrowRate: number;
    savingsRate: number;
  };

  const priceData = sortedEvents.reduce<DataPoint[]>((acc, event, idx) => {
    const price =
      event?.eventName === "PriceUpdated" ? 1 / (Number(formatEther(event?.args?.price || 0n)) / ethPriceInUSD) : 0;
    const borrowRate = event?.eventName === "BorrowRateUpdated" ? Number(event?.args?.newRate || 0n) / 100 : -1;
    const savingsRate = event?.eventName === "SavingsRateUpdated" ? Number(event?.args?.newRate || 0n) / 100 : -1;

    const prevPrice = acc[idx - 1]?.price || 1;
    const prevBorrowRate = acc[idx - 1]?.borrowRate || 0;
    const prevSavingsRate = acc[idx - 1]?.savingsRate || 0;

    return [
      ...acc,
      {
        blockNumber: Number(event?.blockNumber) || 0,
        price: price && Number.isFinite(price) ? price : prevPrice,
        borrowRate: borrowRate >= 0 && Number.isFinite(borrowRate) ? borrowRate : prevBorrowRate,
        savingsRate: savingsRate >= 0 && Number.isFinite(savingsRate) ? savingsRate : prevSavingsRate,
      },
    ];
  }, []);

  return (
    <div className="card bg-base-100 shadow-xl border border-base-300">
      <div className="card-body p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-base-content mb-1">Price & Rates Overview</h3>
            <p className="text-sm text-base-content/70">
              Monitor MyUSD&apos;s price dynamics and interest rates in real-time
            </p>
          </div>
          <div className="flex items-center gap-3">
            <TooltipInfo
              top={0}
              right={0}
              infoText="Monitor MyUSD's price dynamics alongside its borrowing and savings interest rates. Toggle rates visibility using the button"
            />
            <button
              className={`btn btn-sm ${showRates ? "btn-primary" : "btn-outline"}`}
              onClick={() => setShowRates(!showRates)}
            >
              {showRates ? "Hide Rates" : "Show Rates"}
            </button>
          </div>
        </div>

        <div className="h-80 w-full">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <span className="loading loading-spinner loading-lg text-primary"></span>
                <p className="mt-4 text-base-content/70">Loading price data...</p>
              </div>
            </div>
          ) : priceData.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ChartBarIcon className="h-8 w-8 text-base-content/50" />
                </div>
                <p className="text-lg font-medium text-base-content/70">No price data available</p>
                <p className="text-sm text-base-content/50">Start trading to see price movements</p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={priceData} margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
                <defs>
                  <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={yellowColor} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={yellowColor} stopOpacity={0} />
                  </linearGradient>
                </defs>

                <XAxis
                  dataKey="blockNumber"
                  stroke={strokeColor}
                  strokeWidth={1}
                  tick={{ fill: strokeColor, fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={() => ""}
                />

                <YAxis
                  yAxisId="left"
                  domain={[
                    (dataMin: number) => Math.max(0.95, dataMin - 0.01),
                    (dataMax: number) => Math.min(1.05, dataMax + 0.01),
                  ]}
                  stroke={strokeColor}
                  strokeWidth={1}
                  tick={{ fill: strokeColor, fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={value => `$${value.toFixed(3)}`}
                />

                {showRates && (
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[(dataMin: number) => Math.max(0, dataMin - 1), (dataMax: number) => dataMax + 1]}
                    stroke={strokeColor}
                    strokeWidth={1}
                    tick={{ fill: strokeColor, fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={value => `${value.toFixed(1)}%`}
                  />
                )}

                <ReferenceLine
                  yAxisId="left"
                  y={1.0}
                  stroke="#71717b"
                  strokeDasharray="5 5"
                  strokeWidth={1.5}
                  label={{ value: "$1.00 Target", position: "insideTopRight", fill: "#71717b", fontSize: 10 }}
                />

                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="price"
                  stroke={yellowColor}
                  strokeWidth={3}
                  dot={false}
                  name="MyUSD Price"
                  fill="url(#priceGradient)"
                />

                {showRates && (
                  <>
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="savingsRate"
                      stroke={greenColor}
                      strokeWidth={2}
                      dot={false}
                      name="Savings Rate"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="borrowRate"
                      stroke={redColor}
                      strokeWidth={2}
                      dot={false}
                      name="Borrow Rate"
                    />
                  </>
                )}

                <Legend
                  verticalAlign="top"
                  align="right"
                  wrapperStyle={{ paddingBottom: 10 }}
                  formatter={value => <span style={{ color: strokeColor, fontSize: 12 }}>{value}</span>}
                  payload={showRates ? undefined : [{ value: "MyUSD Price", type: "line", color: yellowColor }]}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default PriceGraph;
