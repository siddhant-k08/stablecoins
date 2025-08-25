"use client";

import ErrorBoundary from "../_components/ErrorBoundary";
import PriceGraph from "../_components/PriceGraph";
import RateControls from "../_components/RateControls";
import SideButtons from "../_components/SideButtons";
import StakersStable from "../_components/StakersTable";
import SupplyGraph from "../_components/SupplyGraph";
import TokenActions from "../_components/TokenActions";
import UserPositionsTable from "../_components/UserPositionsTable";
import type { NextPage } from "next";

const Dashboard: NextPage = () => {
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-base-200">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-base-content mb-2">MyUSD Dashboard</h1>
                <p className="text-base-content/70">Monitor your stablecoin positions and market dynamics</p>
              </div>
              <div className="flex items-center gap-4">
                <TokenActions />
                <SideButtons />
              </div>
            </div>
          </div>

          {/* Rate Controls Section */}
          <div className="mb-8">
            <RateControls />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Left Column - Main Charts and Data */}
            <div className="xl:col-span-2 space-y-8">
              <PriceGraph />
              <UserPositionsTable />
            </div>

            {/* Right Column - Sidebar */}
            <div className="space-y-8">
              <SupplyGraph />
              <StakersStable />
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default Dashboard;
