import React, { useCallback, useState } from "react";
import TooltipInfo from "./TooltipInfo";
import { CheckIcon, PencilIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { IntegerInput } from "~~/components/scaffold-eth";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

interface RateInputProps {
  value: bigint | undefined;
  isEditing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (value: string) => Promise<void>;
  newValue: string;
  onNewValueChange: (value: string) => void;
  label: string;
}

const RateInput: React.FC<RateInputProps> = ({
  value,
  isEditing,
  onEdit,
  onCancel,
  onSave,
  newValue,
  onNewValueChange,
  label,
}) => {
  const formattedValue = Number(value ?? 0n) / 100;

  return (
    <div className="bg-base-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-base-content/70">{label}</span>
        {!isEditing && (
          <button className="btn btn-ghost btn-xs" onClick={onEdit} aria-label="Edit rate">
            <PencilIcon className="h-3 w-3" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        {isEditing ? (
          <>
            <div className="flex-1">
              <IntegerInput value={newValue} onChange={onNewValueChange} placeholder="0.00" disableMultiplyBy1e18 />
            </div>
            <div className="flex gap-1">
              <button
                className="btn btn-success btn-sm btn-circle"
                onClick={() => onSave(newValue)}
                aria-label="Save rate"
              >
                <CheckIcon className="h-3 w-3" />
              </button>
              <button className="btn btn-error btn-sm btn-circle" onClick={onCancel} aria-label="Cancel edit">
                <XMarkIcon className="h-3 w-3" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-base-content">{formattedValue.toFixed(2)}%</span>
          </div>
        )}
      </div>
    </div>
  );
};

const RateControls: React.FC = () => {
  const [newBorrowRate, setNewBorrowRate] = useState<string>("");
  const [newSavingsRate, setNewSavingsRate] = useState<string>("");
  const [isEditingBR, setIsEditingBR] = useState<boolean>(false);
  const [isEditingSR, setIsEditingSR] = useState<boolean>(false);

  const { data: savingsRate } = useScaffoldReadContract({
    contractName: "MyUSDStaking",
    functionName: "savingsRate",
  });

  const { data: borrowRate } = useScaffoldReadContract({
    contractName: "MyUSDEngine",
    functionName: "borrowRate",
  });

  const { writeContractAsync: writeRateControllerContractAsync } = useScaffoldWriteContract({
    contractName: "RateController",
  });

  const handleSaveSavingsRate = useCallback(
    async (value: string) => {
      try {
        await writeRateControllerContractAsync({
          functionName: "setSavingsRate",
          args: [BigInt(Math.round(Number(value) * 100))],
        });
        setIsEditingSR(false);
      } catch (error) {
        console.error("Failed to update savings rate:", error);
      }
    },
    [writeRateControllerContractAsync],
  );

  const handleSaveBorrowRate = useCallback(
    async (value: string) => {
      try {
        await writeRateControllerContractAsync({
          functionName: "setBorrowRate",
          args: [BigInt(Math.round(Number(value) * 100))],
        });
        setIsEditingBR(false);
      } catch (error) {
        console.error("Failed to update borrow rate:", error);
      }
    },
    [writeRateControllerContractAsync],
  );

  return (
    <div className="card bg-base-100 shadow-xl border border-base-300">
      <div className="card-body p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-base-content mb-1">Interest Rate Controls</h3>
            <p className="text-sm text-base-content/70">Manage borrow and savings rates to maintain price stability</p>
          </div>
          <TooltipInfo top={0} right={0} infoText="Set the borrow rate and savings rate for the engine in %" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RateInput
            label="Borrow Rate"
            value={borrowRate}
            isEditing={isEditingBR}
            onEdit={() => setIsEditingBR(true)}
            onCancel={() => {
              setIsEditingBR(false);
              setNewBorrowRate("");
            }}
            onSave={handleSaveBorrowRate}
            newValue={newBorrowRate}
            onNewValueChange={setNewBorrowRate}
          />

          <RateInput
            label="Savings Rate"
            value={savingsRate}
            isEditing={isEditingSR}
            onEdit={() => setIsEditingSR(true)}
            onCancel={() => {
              setIsEditingSR(false);
              setNewSavingsRate("");
            }}
            onSave={handleSaveSavingsRate}
            newValue={newSavingsRate}
            onNewValueChange={setNewSavingsRate}
          />
        </div>
      </div>
    </div>
  );
};

export default RateControls;
