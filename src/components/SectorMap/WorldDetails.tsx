import { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/store';
import { selectSystem } from '../../store/slices/sectorSlice';

const POPULATION_LABELS = [
  'Failed Colony',
  'Outpost',
  'Fewer than a million',
  'Several million',
  'Hundreds of millions',
  'Billions',
  'Alien inhabitants',
];

export default function WorldDetails() {
  const dispatch = useDispatch();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const sector = useSelector((state: RootState) => state.sector.currentSector);
  const selectedSystemId = useSelector((state: RootState) => state.sector.selectedSystemId);
  const factions = useSelector((state: RootState) => state.factions.factions);

  // Focus management for accessibility
  useEffect(() => {
    if (selectedSystemId && panelRef.current) {
      // Focus the panel when it opens
      panelRef.current.focus();
    }
  }, [selectedSystemId]);

  // Handle Escape key to close
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedSystemId) {
        dispatch(selectSystem(null));
        // Return focus to the map container
        const mapContainer = document.querySelector('.sector-map-container');
        if (mapContainer instanceof HTMLElement) {
          mapContainer.focus();
        }
      }
    };

    if (selectedSystemId) {
      document.addEventListener('keydown', handleEscape);
      return () => {
        document.removeEventListener('keydown', handleEscape);
      };
    }
  }, [selectedSystemId, dispatch]);

  if (!sector || !selectedSystemId) return null;

  const system = sector.systems.find((s) => s.id === selectedSystemId);
  if (!system) return null;

  const handleClose = () => {
    dispatch(selectSystem(null));
    // Return focus to the map container
    const mapContainer = document.querySelector('.sector-map-container');
    if (mapContainer instanceof HTMLElement) {
      mapContainer.focus();
    }
  };

  const populationLabel = POPULATION_LABELS[system.primaryWorld.population] || 'Unknown';

  // Find factions that have this system as their homeworld
  const homeworldFactions = factions.filter((faction) => faction.homeworld === system.id);

  // Find all assets in this system (from any faction)
  const assetsInSystem = factions.flatMap((faction) =>
    faction.assets
      .filter((asset) => asset.location === system.id)
      .map((asset) => ({ ...asset, factionId: faction.id, factionName: faction.name }))
  );

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-label={`Details for ${system.name}`}
      style={{
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: '400px',
        backgroundColor: '#2a2a2a',
        borderLeft: '1px solid #444',
        overflowY: 'auto',
        zIndex: 100,
        boxShadow: '-2px 0 8px rgba(0, 0, 0, 0.3)',
        outline: 'none',
        transition: 'transform 0.3s ease-in-out',
      }}
    >
      <div style={{ padding: '20px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, color: '#fff', fontSize: '24px' }}>{system.name}</h2>
          <button
            ref={closeButtonRef}
            onClick={handleClose}
            aria-label="Close system details"
            style={{
              background: 'none',
              border: '1px solid #555',
              color: '#fff',
              padding: '6px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#444';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
            onFocus={(e) => {
              e.currentTarget.style.outline = '2px solid #4a9eff';
              e.currentTarget.style.outlineOffset = '2px';
            }}
            onBlur={(e) => {
              e.currentTarget.style.outline = 'none';
            }}
          >
            Close
          </button>
        </div>

        {/* Primary World Section */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#fff', fontSize: '18px', marginBottom: '12px', borderBottom: '1px solid #444', paddingBottom: '8px' }}>
            Primary World: {system.primaryWorld.name}
          </h3>

          {/* Core Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            <div>
              <div style={{ color: '#aaa', fontSize: '12px', marginBottom: '4px' }}>Atmosphere</div>
              <div style={{ color: '#fff', fontSize: '14px' }}>{system.primaryWorld.atmosphere}</div>
            </div>
            <div>
              <div style={{ color: '#aaa', fontSize: '12px', marginBottom: '4px' }}>Temperature</div>
              <div style={{ color: '#fff', fontSize: '14px' }}>{system.primaryWorld.temperature}</div>
            </div>
            <div>
              <div style={{ color: '#aaa', fontSize: '12px', marginBottom: '4px' }}>Biosphere</div>
              <div style={{ color: '#fff', fontSize: '14px' }}>{system.primaryWorld.biosphere}</div>
            </div>
            <div>
              <div style={{ color: '#aaa', fontSize: '12px', marginBottom: '4px' }}>Population</div>
              <div style={{ color: '#fff', fontSize: '14px' }}>{populationLabel}</div>
            </div>
            <div>
              <div style={{ color: '#aaa', fontSize: '12px', marginBottom: '4px' }}>Tech Level</div>
              <div style={{ color: '#fff', fontSize: '14px' }}>TL{system.primaryWorld.techLevel}</div>
            </div>
            <div>
              <div style={{ color: '#aaa', fontSize: '12px', marginBottom: '4px' }}>Government</div>
              <div style={{ color: '#fff', fontSize: '14px' }}>{system.primaryWorld.government}</div>
            </div>
          </div>

          {/* World Tags */}
          {system.primaryWorld.tags && system.primaryWorld.tags.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <div style={{ color: '#aaa', fontSize: '12px', marginBottom: '8px' }}>World Tags</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {system.primaryWorld.tags.map((tag, index) => (
                  <span
                    key={index}
                    style={{
                      backgroundColor: '#444',
                      color: '#fff',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                    }}
                    title={tag}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Trade Codes */}
          {system.primaryWorld.tradeCodes && system.primaryWorld.tradeCodes.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <div style={{ color: '#aaa', fontSize: '12px', marginBottom: '8px' }}>Trade Codes</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {system.primaryWorld.tradeCodes.map((code, index) => (
                  <span
                    key={index}
                    style={{
                      backgroundColor: '#3a5a3a',
                      color: '#fff',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                    }}
                  >
                    {code}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Secondary Worlds */}
        {system.secondaryWorlds && system.secondaryWorlds.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ color: '#fff', fontSize: '18px', marginBottom: '12px', borderBottom: '1px solid #444', paddingBottom: '8px' }}>
              Secondary Worlds ({system.secondaryWorlds.length})
            </h3>
            <div style={{ color: '#aaa', fontSize: '14px' }}>
              Secondary world generation not yet implemented.
            </div>
          </div>
        )}

        {/* Points of Interest */}
        {system.pointsOfInterest && system.pointsOfInterest.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ color: '#fff', fontSize: '18px', marginBottom: '12px', borderBottom: '1px solid #444', paddingBottom: '8px' }}>
              Points of Interest ({system.pointsOfInterest.length})
            </h3>
            <div style={{ color: '#aaa', fontSize: '14px' }}>
              Points of interest generation not yet implemented.
            </div>
          </div>
        )}

        {/* Factions Section */}
        {(homeworldFactions.length > 0 || assetsInSystem.length > 0) && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ color: '#fff', fontSize: '18px', marginBottom: '12px', borderBottom: '1px solid #444', paddingBottom: '8px' }}>
              Factions & Assets
            </h3>

            {/* Homeworld Factions */}
            {homeworldFactions.length > 0 && (
              <div style={{ marginBottom: '16px' }}>
                <div style={{ color: '#aaa', fontSize: '12px', marginBottom: '8px', fontWeight: '600' }}>
                  Homeworld of:
                </div>
                {homeworldFactions.map((faction) => {
                  const factionAssets = assetsInSystem.filter((asset) => asset.factionId === faction.id);
                  return (
                    <div
                      key={faction.id}
                      style={{
                        padding: '12px',
                        backgroundColor: '#2a2a2a',
                        borderRadius: '4px',
                        border: '1px solid #4a9eff',
                        marginBottom: '12px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                        <div>
                          <div style={{ color: '#fff', fontSize: '16px', fontWeight: '600' }}>{faction.name}</div>
                          <div style={{ color: '#aaa', fontSize: '12px', marginTop: '2px' }}>{faction.type}</div>
                        </div>
                        <div
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#4a9eff',
                            color: '#fff',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: '600',
                          }}
                        >
                          Homeworld
                        </div>
                      </div>

                      {/* Faction Attributes */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '8px', fontSize: '11px' }}>
                        <div style={{ textAlign: 'center', padding: '4px', backgroundColor: '#1a1a1a', borderRadius: '4px' }}>
                          <div style={{ color: '#aaa' }}>HP</div>
                          <div style={{ color: '#fff' }}>
                            {faction.attributes.hp}/{faction.attributes.maxHp}
                          </div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '4px', backgroundColor: '#1a1a1a', borderRadius: '4px' }}>
                          <div style={{ color: '#aaa' }}>Force</div>
                          <div style={{ color: '#fff' }}>{faction.attributes.force}</div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '4px', backgroundColor: '#1a1a1a', borderRadius: '4px' }}>
                          <div style={{ color: '#aaa' }}>Cunning</div>
                          <div style={{ color: '#fff' }}>{faction.attributes.cunning}</div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '4px', backgroundColor: '#1a1a1a', borderRadius: '4px' }}>
                          <div style={{ color: '#aaa' }}>Wealth</div>
                          <div style={{ color: '#fff' }}>{faction.attributes.wealth}</div>
                        </div>
                      </div>

                      {/* Faction Tags */}
                      {faction.tags.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
                          {faction.tags.map((tag) => (
                            <span
                              key={tag}
                              style={{
                                padding: '2px 6px',
                                backgroundColor: '#4a9eff',
                                color: '#fff',
                                borderRadius: '3px',
                                fontSize: '10px',
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Assets in this system for this faction */}
                      {factionAssets.length > 0 && (
                        <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #444' }}>
                          <div style={{ color: '#aaa', fontSize: '11px', marginBottom: '6px', fontWeight: '600' }}>
                            Assets ({factionAssets.length}):
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {factionAssets.map((asset) => (
                              <div
                                key={asset.id}
                                style={{
                                  padding: '6px 8px',
                                  backgroundColor: '#1a1a1a',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <div style={{ color: '#fff', fontWeight: '500' }}>{asset.type}</div>
                                    <div style={{ color: '#aaa', fontSize: '10px', marginTop: '2px' }}>
                                      {asset.category} • HP: {asset.hp}/{asset.maxHp}
                                    </div>
                                  </div>
                                  {asset.stealthed && (
                                    <div
                                      style={{
                                        padding: '2px 6px',
                                        backgroundColor: '#6b4a9e',
                                        color: '#fff',
                                        borderRadius: '3px',
                                        fontSize: '10px',
                                        fontWeight: '600',
                                      }}
                                    >
                                      Stealthed
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Assets from other factions (not homeworld) */}
            {assetsInSystem.filter((asset) => !homeworldFactions.some((f) => f.id === asset.factionId)).length > 0 && (
              <div>
                <div style={{ color: '#aaa', fontSize: '12px', marginBottom: '8px', fontWeight: '600' }}>
                  Other Assets:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {assetsInSystem
                    .filter((asset) => !homeworldFactions.some((f) => f.id === asset.factionId))
                    .map((asset) => (
                      <div
                        key={asset.id}
                        style={{
                          padding: '8px',
                          backgroundColor: '#2a2a2a',
                          borderRadius: '4px',
                          border: '1px solid #555',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                          <div>
                            <div style={{ color: '#fff', fontSize: '14px', fontWeight: '500' }}>{asset.type}</div>
                            <div style={{ color: '#aaa', fontSize: '11px', marginTop: '2px' }}>
                              {asset.factionName} • {asset.category} • HP: {asset.hp}/{asset.maxHp}
                            </div>
                          </div>
                          {asset.stealthed && (
                            <div
                              style={{
                                padding: '2px 6px',
                                backgroundColor: '#6b4a9e',
                                color: '#fff',
                                borderRadius: '3px',
                                fontSize: '10px',
                                fontWeight: '600',
                              }}
                            >
                              Stealthed
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* No factions or assets message */}
            {homeworldFactions.length === 0 && assetsInSystem.length === 0 && (
              <div style={{ color: '#aaa', fontSize: '14px', fontStyle: 'italic' }}>
                No factions or assets present in this system.
              </div>
            )}
          </div>
        )}

        {/* Routes */}
        {system.routes && system.routes.length > 0 && (
          <div>
            <h3 style={{ color: '#fff', fontSize: '18px', marginBottom: '12px', borderBottom: '1px solid #444', paddingBottom: '8px' }}>
              Connections ({system.routes.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {system.routes.map((route, index) => {
                const targetSystem = sector.systems.find((s) => s.id === route.systemId);
                if (!targetSystem) return null;
                return (
                  <div
                    key={index}
                    style={{
                      padding: '8px',
                      backgroundColor: route.isTradeRoute ? '#3a3a1a' : '#2a2a2a',
                      borderRadius: '4px',
                      border: `1px solid ${route.isTradeRoute ? '#ff8c00' : '#4a9eff'}`,
                    }}
                  >
                    <div style={{ color: '#fff', fontSize: '14px' }}>{targetSystem.name}</div>
                    {route.isTradeRoute && (
                      <div style={{ color: '#ff8c00', fontSize: '11px', marginTop: '4px' }}>Trade Route</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

