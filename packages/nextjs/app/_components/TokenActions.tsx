import React from "react";
import { TokenSwapModal } from "./Modals/TokenSwapModal";
import { TokenTransferModal } from "./Modals/TokenTransferModal";
import TooltipInfo from "./TooltipInfo";
import { formatEther } from "viem";
import { hardhat } from "viem/chains";
import { useAccount } from "wagmi";
import { ArrowsRightLeftIcon, PaperAirplaneIcon } from "@heroicons/react/24/outline";
import { useAnimationConfig, useScaffoldReadContract } from "~~/hooks/scaffold-eth";
import { tokenName } from "~~/utils/constant";

const TokenActions = () => {
  const { address, chain: ConnectedChain } = useAccount();
  const transferModalId = `${tokenName}-transfer-modal`;
  const swapModalId = `${tokenName}-swap-modal`;

  const { data: stablecoinBalance } = useScaffoldReadContract({
    contractName: "MyUSD",
    functionName: "balanceOf",
    args: [address],
  });

  const { data: ethMyUSDPrice } = useScaffoldReadContract({
    contractName: "Oracle",
    functionName: "getETHMyUSDPrice",
  });

  const { data: ethUSDPrice } = useScaffoldReadContract({
    contractName: "Oracle",
    functionName: "getETHUSDPrice",
  });
  const ethPriceInUSD = Number(formatEther(ethUSDPrice || 0n));

  const myUSDPrice = 1 / (Number(formatEther(ethMyUSDPrice || 0n)) / ethPriceInUSD);

  const tokenBalance = `${Math.floor(Number(formatEther(stablecoinBalance || 0n)) * 100) / 100}`;
  const { showAnimation } = useAnimationConfig(stablecoinBalance);

  return (
    <div className="card bg-base-100 shadow-lg border border-base-300">
      <div className="card-body p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TooltipInfo top={0} right={0} infoText={`Here you can send ${tokenName} to any address or swap it`} />
            <h4 className="font-semibold text-base-content">{tokenName} Wallet</h4>
          </div>
        </div>

        <div className="space-y-3">
          <div className="bg-base-200 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-base-content/70">Balance</span>
              <span className="text-xs text-base-content/50">{tokenName}</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`text-lg font-bold transition-all ${
                  showAnimation ? "text-warning animate-pulse" : "text-base-content"
                }`}
              >
                {tokenBalance}
              </span>
            </div>
          </div>

          <div className="bg-base-200 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-base-content/70">Current Price</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`text-lg font-bold transition-all ${
                  isNaN(myUSDPrice) ? "text-base-content/50 animate-pulse" : "text-base-content"
                }`}
              >
                {isNaN(myUSDPrice) ? "Loading..." : `$${myUSDPrice.toFixed(5)}`}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <label htmlFor={`${transferModalId}`} className="btn btn-primary btn-sm flex-1">
              <PaperAirplaneIcon className="h-4 w-4 mr-1" />
              Send
            </label>
            {ConnectedChain?.id === hardhat.id && (
              <label htmlFor={`${swapModalId}`} className="btn btn-outline btn-sm flex-1">
                <ArrowsRightLeftIcon className="h-4 w-4 mr-1" />
                Swap
              </label>
            )}
          </div>
        </div>
      </div>

      <TokenTransferModal tokenBalance={tokenBalance} connectedAddress={address || ""} modalId={`${transferModalId}`} />
      <TokenSwapModal
        tokenBalance={tokenBalance}
        connectedAddress={address || ""}
        ETHprice={Number(formatEther(ethMyUSDPrice || 0n)).toFixed(2)}
        modalId={`${swapModalId}`}
      />
    </div>
  );
};

export default TokenActions;
