import { useState } from "react";
import TooltipInfo from "../TooltipInfo";
import { Address, parseEther } from "viem";
import { ArrowDownIcon, ArrowsRightLeftIcon } from "@heroicons/react/24/outline";
import { Balance, IntegerInput } from "~~/components/scaffold-eth";
import { useDeployedContractInfo, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { tokenName } from "~~/utils/constant";

type TokenSwapModalProps = {
  tokenBalance: string;
  connectedAddress: string;
  ETHprice: string;
  modalId: string;
};

export const TokenSwapModal = ({ tokenBalance, connectedAddress, ETHprice, modalId }: TokenSwapModalProps) => {
  const [loading, setLoading] = useState(false);
  const [sellToken, setSellToken] = useState<"MyUSD" | "ETH">("MyUSD");
  const [sellValue, setSellValue] = useState("");
  const [buyValue, setBuyValue] = useState("");

  const { data: stablecoinDEXContract } = useDeployedContractInfo({
    contractName: "DEX",
  });

  const { writeContractAsync: writeDEXContract } = useScaffoldWriteContract({
    contractName: "DEX",
  });

  const { writeContractAsync: writeMyUSDContract } = useScaffoldWriteContract({
    contractName: "MyUSD",
  });

  const handleChangeSellToken = () => {
    setSellToken(sellToken === "MyUSD" ? "ETH" : "MyUSD");
    setSellValue("");
    setBuyValue("");
  };

  const ethToToken = (ethAmount: string): string => {
    const tokenAmount = Number(ethAmount) * Number(ETHprice);
    return tokenAmount.toFixed(8);
  };

  const tokenToETH = (tokenAmount: string): string => {
    const ethAmount = Number(tokenAmount) / Number(ETHprice);
    return ethAmount.toFixed(8);
  };

  const handleChangeInput = (isSell: boolean, newValue: string) => {
    if (newValue === "") {
      setSellValue("");
      setBuyValue("");
      return;
    }
    if (isSell) {
      setSellValue(newValue);
      const tokenAmount = sellToken === "ETH" ? ethToToken(newValue) : tokenToETH(newValue);
      setBuyValue(tokenAmount);
    } else {
      setBuyValue(newValue);
      const ethAmount = sellToken === "MyUSD" ? ethToToken(newValue) : tokenToETH(newValue);
      setSellValue(ethAmount);
    }
  };

  const handleSwap = async () => {
    setLoading(true);
    if (sellToken === "MyUSD") {
      try {
        await writeMyUSDContract({
          functionName: "approve",
          args: [stablecoinDEXContract?.address, parseEther(sellValue)],
        });
        await writeDEXContract({
          functionName: "swap",
          args: [parseEther(sellValue)],
        });

        setSellValue("");
        setBuyValue("");
      } catch (error) {
        console.error("Error sending MyUSD:", error);
      } finally {
        setLoading(false);
      }
    } else {
      try {
        await writeDEXContract({
          functionName: "swap",
          args: [parseEther(sellValue)],
          value: parseEther(sellValue as `${number}`),
        });

        setBuyValue("");
        setSellValue("");
      } catch (error) {
        console.error("Error minting MyUSD:", error);
      } finally {
        setLoading(false);
      }
    }
  };
  return (
    <div>
      <input type="checkbox" id={`${modalId}`} className="modal-toggle" />
      <label htmlFor={`${modalId}`} className="modal cursor-pointer">
        <label className="modal-box relative max-w-md">
          {/* dummy input to capture event onclick on modal box */}
          <input className="h-0 w-0 absolute top-0 left-0" />

          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-base-content">Token Swap</h3>
            <div className="flex items-center gap-2">
              <TooltipInfo top={0} right={0} infoText={`Here you can swap ${tokenName} for ETH and vice versa`} />
              <label htmlFor={`${modalId}`} className="btn btn-ghost btn-sm btn-circle">
                ✕
              </label>
            </div>
          </div>

          {/* Available Balances */}
          <div className="bg-base-200 rounded-lg p-4 mb-6">
            <h4 className="text-sm font-semibold text-base-content/70 mb-2">Available Balances</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-base-content/50">MyUSD</span>
                <p className="font-medium">
                  {tokenBalance} {tokenName}
                </p>
              </div>
              <div>
                <span className="text-xs text-base-content/50">ETH</span>
                <Balance address={connectedAddress as Address} className="font-medium" />
              </div>
            </div>
          </div>

          {/* Swap Interface */}
          <div className="space-y-4">
            {/* Sell Input */}
            <div className="bg-base-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-base-content/70">You Pay</span>
                <span className="text-sm font-medium text-base-content">{sellToken === "MyUSD" ? "MyUSD" : "ETH"}</span>
              </div>
              <IntegerInput
                value={sellValue}
                onChange={newValue => {
                  handleChangeInput(true, newValue);
                }}
                placeholder="0.00"
                disableMultiplyBy1e18
              />
            </div>

            {/* Swap Direction Button */}
            <div className="flex justify-center">
              <button
                className="btn btn-circle btn-sm btn-outline"
                onClick={handleChangeSellToken}
                aria-label="Switch swap direction"
              >
                <ArrowDownIcon className="h-4 w-4" />
              </button>
            </div>

            {/* Buy Input */}
            <div className="bg-base-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-base-content/70">You Receive</span>
                <span className="text-sm font-medium text-base-content">{sellToken === "MyUSD" ? "ETH" : "MyUSD"}</span>
              </div>
              <IntegerInput
                value={buyValue}
                onChange={newValue => {
                  handleChangeInput(false, newValue);
                }}
                placeholder="0.00"
                disableMultiplyBy1e18
              />
            </div>

            {/* Swap Button */}
            <button
              className="btn btn-primary w-full btn-lg"
              onClick={handleSwap}
              disabled={loading || !sellValue || !buyValue}
            >
              {!loading ? (
                <>
                  <ArrowsRightLeftIcon className="h-5 w-5 mr-2" />
                  Swap Tokens
                </>
              ) : (
                <>
                  <span className="loading loading-spinner loading-sm mr-2"></span>
                  Swapping...
                </>
              )}
            </button>
          </div>
        </label>
      </label>
    </div>
  );
};
