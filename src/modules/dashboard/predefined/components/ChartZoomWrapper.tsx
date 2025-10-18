interface ChartZoomWrapperProps {
  children: React.ReactElement;
  zoom: number;
}

export const ChartZoomWrapper = ({ children, zoom }: ChartZoomWrapperProps) => {
  return (
    <div className="relative w-full h-full overflow-x-auto">
      <div
        className="w-full h-full"
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: "top left",
          transition: "transform 0.3s ease",
        }}
      >
        {children}
      </div>
    </div>
  );
};