import { useState } from 'react';
import { useDispatch } from 'react-redux';
import MainLayout from './components/MainLayout';
import SectorMap from './components/SectorMap/SectorMap';
import FactionManager from './components/FactionManager/FactionManager';
import { generateSector } from './services/sectorGenerator';
import { setSector } from './store/slices/sectorSlice';
import './App.css';

type ViewMode = 'sector' | 'factions';

function App() {
  const dispatch = useDispatch();
  const [viewMode, setViewMode] = useState<ViewMode>('sector');

  const handleGenerateSector = () => {
    const newSector = generateSector();
    dispatch(setSector(newSector));
  };

  return (
    <MainLayout>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
        <div style={{ padding: '1rem 2rem', borderBottom: '1px solid #333', flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <h2 style={{ margin: 0 }}>Stars Without Number</h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setViewMode('sector')}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: viewMode === 'sector' ? '#4a9eff' : 'transparent',
                  color: viewMode === 'sector' ? '#fff' : '#e0e0e0',
                  border: '1px solid #333',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                Sector Map
              </button>
              <button
                onClick={() => setViewMode('factions')}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: viewMode === 'factions' ? '#4a9eff' : 'transparent',
                  color: viewMode === 'factions' ? '#fff' : '#e0e0e0',
                  border: '1px solid #333',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                Factions
              </button>
            </div>
          </div>
          {viewMode === 'sector' && (
            <button
              onClick={handleGenerateSector}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#4a9eff',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              Generate New Sector
            </button>
          )}
        </div>
        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
          {viewMode === 'sector' ? (
            <div style={{ padding: '0 2rem 2rem 2rem', height: '100%' }}>
              <SectorMap />
            </div>
          ) : (
            <FactionManager />
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default App;
