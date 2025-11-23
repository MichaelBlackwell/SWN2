import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/store';
import type { AppDispatch } from '../../store/store';
import { selectFaction, removeFaction } from '../../store/slices/factionsSlice';
import FactionCreationForm from './FactionCreationForm';
import './FactionManager.css';

export default function FactionManager() {
  const dispatch = useDispatch<AppDispatch>();
  const factions = useSelector((state: RootState) => state.factions.factions);
  const selectedFactionId = useSelector(
    (state: RootState) => state.factions.selectedFactionId
  );
  const systems = useSelector(
    (state: RootState) => state.sector.currentSector?.systems || []
  );

  const getSystemName = (systemId: string): string => {
    const system = systems.find((s) => s.id === systemId);
    return system?.name || 'Unknown System';
  };

  const handleFactionClick = (factionId: string) => {
    dispatch(
      selectFaction(
        selectedFactionId === factionId ? null : factionId
      )
    );
  };

  const handleRemoveFaction = (e: React.MouseEvent, factionId: string) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to remove this faction?')) {
      dispatch(removeFaction(factionId));
    }
  };

  return (
    <div className="faction-manager">
      <div className="faction-manager-header">
        <h2>Faction Management</h2>
        <div>
          <strong>{factions.length}</strong> faction{factions.length !== 1 ? 's' : ''} created
        </div>
      </div>
      <div className="faction-manager-content">
        <div className="faction-creation-form">
          <FactionCreationForm />
        </div>
        <div className="faction-list">
          <h2>Factions</h2>
          {factions.length === 0 ? (
            <div className="empty-state">
              <p>No factions created yet.</p>
              <p>Create your first faction using the form on the left.</p>
            </div>
          ) : (
            <div>
              {factions.map((faction) => (
                <div
                  key={faction.id}
                  className={`faction-item ${
                    selectedFactionId === faction.id ? 'selected' : ''
                  }`}
                  onClick={() => handleFactionClick(faction.id)}
                >
                  <div className="faction-item-header">
                    <div>
                      <div className="faction-item-name">{faction.name}</div>
                      <div className="faction-item-type">{faction.type}</div>
                    </div>
                    <button
                      onClick={(e) => handleRemoveFaction(e, faction.id)}
                      style={{
                        padding: '0.25rem 0.5rem',
                        fontSize: '0.75rem',
                        backgroundColor: '#ff6b6b',
                        color: 'white',
                        border: 'none',
                      }}
                    >
                      Remove
                    </button>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Homeworld: {getSystemName(faction.homeworld)}
                  </div>
                  {faction.goal && (
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                      Goal: {faction.goal.type}
                    </div>
                  )}
                  <div className="faction-item-attributes">
                    <div>
                      <strong>HP</strong>
                      {faction.attributes.hp} / {faction.attributes.maxHp}
                    </div>
                    <div>
                      <strong>Force</strong>
                      {faction.attributes.force}
                    </div>
                    <div>
                      <strong>Cunning</strong>
                      {faction.attributes.cunning}
                    </div>
                    <div>
                      <strong>Wealth</strong>
                      {faction.attributes.wealth}
                    </div>
                  </div>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    FacCreds: {faction.facCreds}
                  </div>
                  {faction.tags.length > 0 && (
                    <div className="faction-item-tags">
                      {faction.tags.map((tag) => (
                        <span key={tag} className="faction-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    Assets: {faction.assets.length}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

