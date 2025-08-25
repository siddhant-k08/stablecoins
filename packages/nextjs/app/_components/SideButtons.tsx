import React, { useCallback, useEffect, useRef, useState } from "react";
import CollateralOperations from "./CollateralOperations";
import MintOperations from "./MintOperations";
import StakeOperations from "./StakeOperations";
import { ChartBarIcon, CurrencyDollarIcon, LockClosedIcon } from "@heroicons/react/24/outline";

type ButtonType = "collateral" | "mint" | "stake";

interface ButtonConfig {
  id: ButtonType;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
}

const BUTTONS: ButtonConfig[] = [
  { id: "collateral", icon: ChartBarIcon, title: "Collateral" },
  { id: "mint", icon: CurrencyDollarIcon, title: "Mint" },
  { id: "stake", icon: LockClosedIcon, title: "Stake" },
];

const HOVER_DELAY = 200;

const SideButton: React.FC<{
  config: ButtonConfig;
  isHovered: boolean;
  onHover: (id: ButtonType) => void;
}> = React.memo(({ config, isHovered, onHover }) => {
  const Icon = config.icon;
  return (
    <button
      className={`btn btn-circle btn-primary transition-transform duration-300 hover:scale-110 ${isHovered ? "ring-2 ring-primary" : ""}`}
      onMouseEnter={() => onHover(config.id)}
    >
      <Icon className="h-6 w-6" />
    </button>
  );
});

SideButton.displayName = "SideButton";

const SideButtons: React.FC = () => {
  const [hoveredButton, setHoveredButton] = useState<ButtonType | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleButtonHover = useCallback((buttonId: ButtonType) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setHoveredButton(buttonId);
  }, []);

  const handleContainerLeave = useCallback(() => {
    timeoutRef.current = setTimeout(() => {
      setHoveredButton(null);
    }, HOVER_DELAY);
  }, []);

  const handleContainerEnter = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const renderModalContent = useCallback(() => {
    if (!hoveredButton) return null;

    switch (hoveredButton) {
      case "collateral":
        return <CollateralOperations />;
      case "mint":
        return <MintOperations />;
      case "stake":
        return <StakeOperations />;
      default:
        return null;
    }
  }, [hoveredButton]);

  return (
    <div className="card bg-base-100 shadow-lg border border-base-300">
      <div className="card-body p-4">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-semibold text-base-content">Quick Actions</h4>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {BUTTONS.map(config => (
            <button
              key={config.id}
              className={`btn btn-outline btn-sm flex-col h-auto py-3 px-2 transition-all duration-200 ${
                hoveredButton === config.id ? "btn-primary" : ""
              }`}
              onMouseEnter={() => handleButtonHover(config.id)}
              onMouseLeave={handleContainerLeave}
            >
              <config.icon className="h-5 w-5 mb-1" />
              <span className="text-xs">{config.title}</span>
            </button>
          ))}
        </div>

        {/* Hover Windows */}
        {hoveredButton && (
          <div
            className="absolute top-full left-0 right-0 mt-2 z-50"
            onMouseEnter={handleContainerEnter}
            onMouseLeave={handleContainerLeave}
          >
            <div className="card bg-base-100 shadow-xl border border-base-300">
              <div className="card-body p-4">{renderModalContent()}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default React.memo(SideButtons);
