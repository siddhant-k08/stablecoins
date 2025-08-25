import React, { useEffect, useState } from "react";
import TooltipInfo from "./TooltipInfo";
import UserPosition from "./UserPosition";
import { formatEther } from "viem";
import { useAccount } from "wagmi";
import { useScaffoldEventHistory, useScaffoldReadContract } from "~~/hooks/scaffold-eth";

const UserPositionsTable = () => {
  const { address: connectedAddress } = useAccount();
  const [users, setUsers] = useState<string[]>([]);
  const { data: events, isLoading } = useScaffoldEventHistory({
    contractName: "MyUSDEngine",
    eventName: "CollateralAdded",
    watch: true,
    blockData: false,
    transactionData: false,
    receiptData: false,
  });
  const { data: ethPrice } = useScaffoldReadContract({
    contractName: "Oracle",
    functionName: "getETHMyUSDPrice",
  });

  useEffect(() => {
    if (!events) return;

    setUsers(prevUsers => {
      const uniqueUsers = new Set([...prevUsers]);
      events
        .filter(event => event && event.args)
        .map(event => event.args.user)
        .filter((user): user is string => !!user)
        .forEach(user => uniqueUsers.add(user));
      return uniqueUsers.size > prevUsers.length ? Array.from(uniqueUsers) : prevUsers;
    });
  }, [events, users]);

  return (
    <div className="card bg-base-100 shadow-xl border border-base-300">
      <div className="card-body p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-base-content mb-1">User Positions</h3>
            <p className="text-sm text-base-content/70">
              Monitor all positions and liquidate undercollateralized accounts
            </p>
          </div>
          <TooltipInfo
            top={0}
            right={0}
            infoText="Monitor all MyUSDEngine positions and liquidate undercollateralized accounts. Hover over the values (Collateral and Debt) to see the exact amounts."
          />
        </div>

        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr className="border-b border-base-300">
                <th className="text-left py-3 px-4 font-semibold text-base-content/70">Address</th>
                <th className="text-left py-3 px-4 font-semibold text-base-content/70">Collateral</th>
                <th className="text-left py-3 px-4 font-semibold text-base-content/70">Debt</th>
                <th className="text-left py-3 px-4 font-semibold text-base-content/70">Ratio</th>
                <th className="text-left py-3 px-4 font-semibold text-base-content/70">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading || events === undefined ? (
                <tr key={"skeleton"}>
                  <td className="py-4 px-4">
                    <div className="skeleton w-36 h-6 rounded"></div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="skeleton w-16 h-6 rounded"></div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="skeleton w-16 h-6 rounded"></div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="skeleton w-16 h-6 rounded"></div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="skeleton w-20 h-6 rounded"></div>
                  </td>
                </tr>
              ) : users.length < 2 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg
                          className="w-8 h-8 text-base-content/50"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                          />
                        </svg>
                      </div>
                      <p className="text-lg font-medium text-base-content/70 mb-2">No user positions available</p>
                      <p className="text-sm text-base-content/50">Start depositing collateral to see positions here</p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map(user => (
                  <UserPosition
                    key={user}
                    user={user}
                    connectedAddress={connectedAddress || ""}
                    ethPrice={Number(formatEther(ethPrice || 0n))}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserPositionsTable;
