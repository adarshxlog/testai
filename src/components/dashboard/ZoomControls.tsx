import { ZoomIn, ZoomOut } from "lucide-react";
import { TbZoomReset } from "react-icons/tb";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

// The component receives three functions as props from its parent.
interface ZoomControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

export const ZoomControls = ({ onZoomIn, onZoomOut, onReset }: ZoomControlsProps) => {
  return (
    <div className="flex flex-row gap-2">
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={onZoomIn}
            className="w-8 h-8 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg flex items-center justify-center transition-colors"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-4 h-4 text-white" />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Zoom in</p>
        </TooltipContent>
      </Tooltip>
      
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={onZoomOut}
            className="w-8 h-8 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg flex items-center justify-center transition-colors"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-4 h-4 text-white" />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Zoom out</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={onReset}
            className="w-8 h-8 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg flex items-center justify-center transition-colors"
            aria-label="Reset zoom"
          >
            <TbZoomReset className="w-4 h-4 text-white" />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Reset zoom</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
};