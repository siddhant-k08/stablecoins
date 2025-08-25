"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import ErrorBoundary from "./_components/ErrorBoundary";
import type { NextPage } from "next";
import { useAccount } from "wagmi";
import { BugAntIcon, ChartBarIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { Address } from "~~/components/scaffold-eth";

const Home: NextPage = () => {
  const { address: connectedAddress } = useAccount();

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-base-200">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-primary/10 to-secondary/10">
          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
            <div className="text-center max-w-4xl mx-auto">
              <div className="mb-8">
                <Image
                  src="/hero.png"
                  width="727"
                  height="231"
                  alt="MyUSD Stablecoin"
                  className="rounded-2xl shadow-2xl mx-auto"
                  priority
                />
              </div>

              <h1 className="text-4xl lg:text-6xl font-bold text-base-content mb-6">
                Welcome to <span className="text-primary">MyUSD</span>
              </h1>

              <p className="text-xl lg:text-2xl text-base-content/80 mb-8 leading-relaxed">
                A decentralized stablecoin backed by ETH collateral, designed to maintain a stable $1 USD peg
              </p>

              {connectedAddress && (
                <div className="bg-base-100 rounded-xl p-6 shadow-lg inline-block mb-8">
                  <p className="text-sm font-medium text-base-content/70 mb-2">Connected Address:</p>
                  <Address address={connectedAddress} />
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/dashboard" className="btn btn-primary btn-lg">
                  Go to Dashboard
                </Link>
                <Link href="/debug" className="btn btn-outline btn-lg">
                  Debug Contracts
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-base-content mb-4">Key Features</h2>
            <p className="text-lg text-base-content/70 max-w-2xl mx-auto">
              Experience the power of decentralized finance with our comprehensive stablecoin ecosystem
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="card bg-base-100 shadow-lg hover:shadow-xl transition-shadow">
              <div className="card-body text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <BugAntIcon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="card-title justify-center">Smart Contracts</h3>
                <p className="text-base-content/70">
                  Interact with your smart contracts using the{" "}
                  <Link href="/debug" className="link link-primary">
                    Debug Contracts
                  </Link>{" "}
                  interface.
                </p>
              </div>
            </div>

            <div className="card bg-base-100 shadow-lg hover:shadow-xl transition-shadow">
              <div className="card-body text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <MagnifyingGlassIcon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="card-title justify-center">Block Explorer</h3>
                <p className="text-base-content/70">
                  Explore your local transactions with the{" "}
                  <Link href="/blockexplorer" className="link link-primary">
                    Block Explorer
                  </Link>{" "}
                  tab.
                </p>
              </div>
            </div>

            <div className="card bg-base-100 shadow-lg hover:shadow-xl transition-shadow">
              <div className="card-body text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <ChartBarIcon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="card-title justify-center">Dashboard</h3>
                <p className="text-base-content/70">
                  Monitor your positions, track prices, and manage your stablecoin portfolio in real-time.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-base-100">
          <div className="max-w-4xl mx-auto px-4 lg:px-8 py-16">
            <div className="text-center">
              <h2 className="text-3xl lg:text-4xl font-bold text-base-content mb-8">About MyUSD</h2>
              <div className="prose prose-lg mx-auto text-base-content/80">
                <p className="mb-6">
                  MyUSD is a crypto-backed stablecoin designed to maintain a peg to $1 USD. Built on Ethereum, it allows
                  users to deposit ETH as collateral and mint stablecoins, providing a bridge between traditional
                  finance and the crypto ecosystem.
                </p>
                <p className="mb-6">
                  The system features advanced mechanisms including collateralization requirements, interest rate
                  management, and liquidation protocols to ensure stability and solvency. Users can participate in
                  minting, staking, and governance of the protocol.
                </p>
                <p>
                  Deploy your contracts to a testnet and submit your application on{" "}
                  <a
                    href="https://speedrunethereum.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="link link-primary"
                  >
                    SpeedRunEthereum.com
                  </a>
                  !
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default Home;
