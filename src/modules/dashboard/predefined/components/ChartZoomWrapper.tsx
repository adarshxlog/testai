import { useState } from "react";
import { ResponsiveContainer } from "recharts";
import { ZoomIn, ZoomOut } from "lucide-react";
import { TbZoomReset } from "react-icons/tb";
import { Tooltip, TooltipTrigger, TooltipContent} from "@/components/ui/tooltip";

interface ChartZoomWrapperProps {
  children: React.ReactElement;
  className?: string;
}

export const ChartZoomWrapper = ({
  children,
  className,
}: ChartZoomWrapperProps) => {
  const [zoom, setZoom] = useState(1);

  const zoomIn = () => setZoom((z) => Math.min(z + 0.2, 3));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.2, 0.5));
  const resetZoom = () => setZoom(1);

  return (
    <div className="relative w-full h-full overflow-x-auto">
      {/* Zoom buttons */}
      <div
        className={`absolute  top-1 right-2 flex flex-row gap-2 z-10 ${
          className || ""
        }`}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={zoomIn}
              className="w-8 h-8 bg-white/90 hover:bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center group"
            >
              <ZoomIn className="w-4 h-4 text-gray-600 group-hover:text-gray-800" />
            </button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Zoom in</p>
          </TooltipContent>
        </Tooltip>
       
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={zoomOut}
              className="w-8 h-8 bg-white/90 hover:bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center group"
            >
              <ZoomOut className="w-4 h-4 text-gray-600 group-hover:text-gray-800" />
            </button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Zoom out</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={resetZoom}
              className="w-8 h-8 bg-white/90 hover:bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center group"
            >
              <TbZoomReset className="w-4 h-4 text-gray-600 group-hover:text-gray-800" />
            </button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Reset zoom</p>
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Chart container with scaling */}
      <div
        className="w-full h-full overflow-auto"
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: "top left",
          transition: "transform 0.3s ease",
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
