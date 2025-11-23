import { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { defineHex, Grid, rectangle, Hex } from 'honeycomb-grid';
import * as d3 from 'd3';
import type { RootState } from '../../store/store';
import type { StarSystem, Route } from '../../types/sector';
import { selectSystem } from '../../store/slices/sectorSlice';
import SystemTooltip from './SystemTooltip';
import WorldDetails from './WorldDetails';

// Define hex shape for honeycomb-grid (pointy-top orientation)
const HexShape = defineHex({ dimensions: 30 });

// Grid dimensions
const GRID_WIDTH = 8;
const GRID_HEIGHT = 10;

// Helper function to get the center point of a hex from its corners
function getHexCenter(hex: Hex): { x: number; y: number } {
  const corners = hex.corners; // corners is a property, not a method
  const sumX = corners.reduce((sum, corner) => sum + corner.x, 0);
  const sumY = corners.reduce((sum, corner) => sum + corner.y, 0);
  return {
    x: sumX / corners.length,
    y: sumY / corners.length,
  };
}

interface SectorMapProps {
  width?: number;
  height?: number;
}

export default function SectorMap({ width = 800, height = 600 }: SectorMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width, height });
  const [tooltipState, setTooltipState] = useState<{
    system: StarSystem | null;
    position: { x: number; y: number } | null;
  }>({ system: null, position: null });
  const sector = useSelector((state: RootState) => state.sector.currentSector);
  const dispatch = useDispatch();

  // Update dimensions when container resizes
  useEffect(() => {
    if (!containerRef.current) return;

    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setDimensions({ width: rect.width, height: rect.height });
        }
      }
    };

    // Initial size - use a small delay to ensure container is rendered
    const timeoutId = setTimeout(() => {
      updateDimensions();
    }, 0);

    const resizeObserver = new ResizeObserver(() => {
      updateDimensions();
    });

    resizeObserver.observe(containerRef.current);

    // Also listen to window resize as a fallback
    window.addEventListener('resize', updateDimensions);

    return () => {
      clearTimeout(timeoutId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateDimensions);
    };
  }, []);

  // Render the map
  useEffect(() => {
    if (!svgRef.current || !sector) return;
    
    // Wait for dimensions to be set
    if (dimensions.width === 0 || dimensions.height === 0) {
      // Try to get dimensions from container if not set yet
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setDimensions({ width: rect.width, height: rect.height });
          return; // Will re-run when dimensions update
        }
      }
      return;
    }

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous render
    
    // Set SVG dimensions explicitly for D3 calculations
    svg.attr('width', dimensions.width).attr('height', dimensions.height);

    // Create main container group for zoom/pan
    const container = svg.append('g').attr('class', 'map-container');

    // Create grid using honeycomb-grid
    const grid = new Grid(HexShape, rectangle({ width: GRID_WIDTH, height: GRID_HEIGHT }));
    const allHexes = Array.from(grid);

    // Create coordinate to hex map for quick lookup
    const coordToHex = new Map<string, Hex>();
    allHexes.forEach((hex) => {
      const key = `${hex.col},${hex.row}`;
      coordToHex.set(key, hex);
    });

    // Calculate grid bounds for centering
    const hexPoints = allHexes.map((hex) => getHexCenter(hex));

    const minX = Math.min(...hexPoints.map((p) => p.x));
    const maxX = Math.max(...hexPoints.map((p) => p.x));
    const minY = Math.min(...hexPoints.map((p) => p.y));
    const maxY = Math.max(...hexPoints.map((p) => p.y));

    const gridWidth = maxX - minX;
    const gridHeight = maxY - minY;
    const gridCenterX = (minX + maxX) / 2;
    const gridCenterY = (minY + maxY) / 2;

    // Create system map for quick lookup
    const systemMap = new Map<string, StarSystem>();
    sector.systems.forEach((system) => {
      systemMap.set(system.id, system);
    });

    // Render base hex grid
    const hexGroup = container.append('g').attr('class', 'hex-grid');
    hexGroup
      .selectAll('path')
      .data(allHexes)
      .enter()
      .append('path')
      .attr('d', (hex: Hex) => {
        const corners = hex.corners; // corners is a property, not a method
        const path = corners
          .map((corner: { x: number; y: number }, i: number) => {
            const cmd = i === 0 ? 'M' : 'L';
            return `${cmd} ${corner.x} ${corner.y}`;
          })
          .join(' ');
        return `${path} Z`;
      })
      .attr('fill', 'none')
      .attr('stroke', '#333')
      .attr('stroke-width', 1)
      .attr('opacity', 0.3);

    // Render routes (below systems)
    // First collect all routes to separate regular and trade routes
    const routesGroup = container.append('g').attr('class', 'routes');
    const regularRoutesGroup = routesGroup.append('g').attr('class', 'regular-routes');
    const tradeRoutesGroup = routesGroup.append('g').attr('class', 'trade-routes');
    const routePairs = new Set<string>();

    // Collect all routes with their properties
    const allRoutes: Array<{
      fromPoint: { x: number; y: number };
      toPoint: { x: number; y: number };
      isTradeRoute: boolean;
    }> = [];

    sector.systems.forEach((system) => {
      system.routes.forEach((route: Route) => {
        const pair = [system.id, route.systemId].sort().join('-');
        if (!routePairs.has(pair)) {
          routePairs.add(pair);

          const targetSystem = systemMap.get(route.systemId);
          if (!targetSystem) return;

          // Get hex positions for both systems using coordinate map
          const fromKey = `${system.coordinates.x},${system.coordinates.y}`;
          const toKey = `${targetSystem.coordinates.x},${targetSystem.coordinates.y}`;
          const fromHex = coordToHex.get(fromKey);
          const toHex = coordToHex.get(toKey);

          if (!fromHex || !toHex) return;

          const fromPoint = getHexCenter(fromHex);
          const toPoint = getHexCenter(toHex);

          // Store route info for later rendering
          allRoutes.push({
            fromPoint,
            toPoint,
            isTradeRoute: Boolean(route.isTradeRoute),
          });
        }
      });
    });

    // Render regular routes first (thin blue lines)
    allRoutes
      .filter((r) => !r.isTradeRoute)
      .forEach((route) => {
        regularRoutesGroup
          .append('line')
          .attr('x1', route.fromPoint.x)
          .attr('y1', route.fromPoint.y)
          .attr('x2', route.toPoint.x)
          .attr('y2', route.toPoint.y)
          .attr('stroke', '#4a9eff') // Blue for regular
          .attr('stroke-width', 1.5) // Thin
          .attr('opacity', 0.7)
          .attr('stroke-linecap', 'round');
      });

    // Render trade routes on top (thick orange lines)
    const tradeRoutes = allRoutes.filter((r) => r.isTradeRoute);
    console.log(`Total routes: ${allRoutes.length}, Trade routes: ${tradeRoutes.length}`);
    
    tradeRoutes.forEach((route) => {
      tradeRoutesGroup
        .append('line')
        .attr('x1', route.fromPoint.x)
        .attr('y1', route.fromPoint.y)
        .attr('x2', route.toPoint.x)
        .attr('y2', route.toPoint.y)
        .attr('stroke', '#ff8c00') // Orange for trade
        .attr('stroke-width', 5) // Thick - increased for visibility
        .attr('opacity', 1) // Fully opaque for visibility
        .attr('stroke-linecap', 'round');
    });

    // Render system markers
    const systemsGroup = container.append('g').attr('class', 'systems');
    sector.systems.forEach((system) => {
      const coordKey = `${system.coordinates.x},${system.coordinates.y}`;
      const hex = coordToHex.get(coordKey);
      if (!hex) return;

      const point = getHexCenter(hex);

      // Determine color based on atmosphere
      const atmosphereColors: Record<string, string> = {
        Corrosive: '#8b4513',
        Inert: '#696969',
        Airless: '#2f4f4f',
        Breathable: '#228b22',
        Thick: '#4169e1',
        Thin: '#87ceeb',
        Exotic: '#9370db',
      };

      const color = atmosphereColors[system.primaryWorld.atmosphere] || '#ffffff';

      // Draw system marker with interactivity
      systemsGroup
        .append('circle')
        .attr('cx', point.x)
        .attr('cy', point.y)
        .attr('r', 8)
        .attr('fill', color)
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .attr('class', 'system-marker')
        .attr('data-system-id', system.id)
        .attr('tabindex', 0)
        .attr('role', 'button')
        .attr('aria-label', `Select system ${system.name}`)
        .style('cursor', 'pointer')
        .on('mouseenter', function (event: MouseEvent) {
          // Get mouse position relative to viewport
          const [mouseX, mouseY] = d3.pointer(event, svgRef.current);
          
          // Convert to viewport coordinates for tooltip
          const rect = svgRef.current!.getBoundingClientRect();
          setTooltipState({
            system,
            position: {
              x: rect.left + mouseX,
              y: rect.top + mouseY,
            },
          });
          
          // Highlight marker
          d3.select(this).attr('r', 10).attr('stroke-width', 3);
        })
        .on('mouseleave', function (this: SVGCircleElement) {
          setTooltipState({ system: null, position: null });
          d3.select(this).attr('r', 8).attr('stroke-width', 2);
        })
        .on('click', function (event: MouseEvent) {
          event.stopPropagation();
          dispatch(selectSystem(system.id));
        })
        .on('keydown', function (event: KeyboardEvent) {
          // Handle keyboard navigation
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.stopPropagation();
            dispatch(selectSystem(system.id));
          }
        });

      // Draw system name label
      systemsGroup
        .append('text')
        .attr('x', point.x)
        .attr('y', point.y + 20)
        .attr('text-anchor', 'middle')
        .attr('fill', '#fff')
        .attr('font-size', '10px')
        .attr('font-family', 'sans-serif')
        .attr('pointer-events', 'none')
        .text(system.name);
    });

    // Center the grid in the viewport
    const initialScale = Math.min(
      (dimensions.width * 0.9) / gridWidth,
      (dimensions.height * 0.9) / gridHeight
    );

    const initialX = dimensions.width / 2 - gridCenterX * initialScale;
    const initialY = dimensions.height / 2 - gridCenterY * initialScale;

    // Set up zoom behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on('zoom', (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
        container.attr('transform', event.transform.toString());
      });

    svg.call(zoom);

    // Set initial transform
    const initialTransform = d3.zoomIdentity
      .translate(initialX, initialY)
      .scale(initialScale);
    svg.call(zoom.transform, initialTransform);
  }, [sector, dimensions]);

  if (!sector) {
    return (
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#999',
        }}
      >
        <p>No sector loaded. Generate a sector to view the map.</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="sector-map-container"
      tabIndex={0}
      role="application"
      aria-label="Sector map"
      style={{
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#1a1a1a',
        position: 'relative',
        minHeight: '400px',
        outline: 'none',
      }}
      onClick={(e) => {
        // Deselect if clicking directly on the SVG background (not on system markers or other elements)
        if (e.target === svgRef.current) {
          dispatch(selectSystem(null));
        }
      }}
    >
      <svg
        ref={svgRef}
        style={{ 
          display: 'block',
        }}
      >
        {/* SVG content is rendered via D3 - dimensions set by D3 based on container */}
      </svg>
      <SystemTooltip system={tooltipState.system} position={tooltipState.position} />
      <WorldDetails />
    </div>
  );
}
