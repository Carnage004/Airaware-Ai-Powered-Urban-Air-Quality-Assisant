import React from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

const DEFAULT_PROFILE = {
  householdMembers: {
    children: false,
    elderly: false,
    respiratorySensitive: false,
  },
  commuteMode: 'public_transport',
  homeType: {
    type: 'apartment',
    windowsFacingRoad: false,
    hasAirPurifier: false,
  },
  cookingFuel: 'lpg',
  outdoorActivityLevel: 'moderate',
  budgetLevel: 'low',
};

export function ProfileForm({ onSubmit, loading, hasLocation }) {
  const [profile, setProfile] = useLocalStorage('airaware_profile_draft', DEFAULT_PROFILE);

  const handleCheckboxChange = (group, field) => {
    setProfile((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [field]: !prev[group][field],
      },
    }));
  };

  const handleFieldChange = (field, value) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(profile);
  };

  return (
    <section className="profile-form-container" aria-labelledby="profile-heading">
      <div className="section-header">
        <h2 id="profile-heading">Lifestyle & Home Profile</h2>
        <p className="section-subheading">
          All fields are optional. Providing context allows AirAware to generate tailored ventilation schedules, route suggestions, and realistic low-emission switches.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="profile-form">
        {/* Household Sensitivity */}
        <fieldset className="form-group-fieldset">
          <legend className="form-legend">Household Demographics (Sensitivity)</legend>
          <div className="checkbox-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={profile.householdMembers.children}
                onChange={() => handleCheckboxChange('householdMembers', 'children')}
              />
              Young Children (&lt;12 yrs)
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={profile.householdMembers.elderly}
                onChange={() => handleCheckboxChange('householdMembers', 'elderly')}
              />
              Elderly (&gt;65 yrs)
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={profile.householdMembers.respiratorySensitive}
                onChange={() => handleCheckboxChange('householdMembers', 'respiratorySensitive')}
              />
              Asthma / Respiratory Sensitivity
            </label>
          </div>
        </fieldset>

        {/* Commute Mode */}
        <fieldset className="form-group-fieldset">
          <legend className="form-legend">Primary Commute Mode</legend>
          <div className="radio-group">
            {[
              { id: 'walk', label: 'Walking' },
              { id: 'cycle', label: 'Bicycle' },
              { id: 'public_transport', label: 'Public Transport (Bus/Metro)' },
              { id: 'bike', label: 'Motorbike / Scooter' },
              { id: 'car', label: 'Car / Cab' },
            ].map((mode) => (
              <label key={mode.id} className="radio-label">
                <input
                  type="radio"
                  name="commuteMode"
                  value={mode.id}
                  checked={profile.commuteMode === mode.id}
                  onChange={(e) => handleFieldChange('commuteMode', e.target.value)}
                />
                {mode.label}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Home Living Conditions */}
        <fieldset className="form-group-fieldset">
          <legend className="form-legend">Home Environment</legend>
          <div className="radio-group" style={{ marginBottom: '1rem' }}>
            <label className="radio-label">
              <input
                type="radio"
                name="homeType"
                value="apartment"
                checked={profile.homeType.type === 'apartment'}
                onChange={() =>
                  setProfile((prev) => ({
                    ...prev,
                    homeType: { ...prev.homeType, type: 'apartment' },
                  }))
                }
              />
              Apartment / Flat
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="homeType"
                value="house"
                checked={profile.homeType.type === 'house'}
                onChange={() =>
                  setProfile((prev) => ({
                    ...prev,
                    homeType: { ...prev.homeType, type: 'house' },
                  }))
                }
              />
              Independent House / Villa
            </label>
          </div>

          <div className="checkbox-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={profile.homeType.windowsFacingRoad}
                onChange={() => handleCheckboxChange('homeType', 'windowsFacingRoad')}
              />
              Windows face heavy road/traffic
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={profile.homeType.hasAirPurifier}
                onChange={() => handleCheckboxChange('homeType', 'hasAirPurifier')}
              />
              Owns HEPA Air Purifier
            </label>
          </div>
        </fieldset>

        {/* Cooking Fuel */}
        <fieldset className="form-group-fieldset">
          <legend className="form-legend">Cooking Setup</legend>
          <div className="radio-group">
            {[
              { id: 'lpg', label: 'LPG / Piped Gas' },
              { id: 'electric', label: 'Electric Stovetop' },
              { id: 'induction', label: 'Induction Cooktop' },
              { id: 'biomass', label: 'Biomass / Wood / Coal' },
            ].map((fuel) => (
              <label key={fuel.id} className="radio-label">
                <input
                  type="radio"
                  name="cookingFuel"
                  value={fuel.id}
                  checked={profile.cookingFuel === fuel.id}
                  onChange={(e) => handleFieldChange('cookingFuel', e.target.value)}
                />
                {fuel.label}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Budget Constraints */}
        <fieldset className="form-group-fieldset">
          <legend className="form-legend">Action Plan Budget Preference</legend>
          <div className="radio-group">
            {[
              { id: 'free', label: 'Zero Cost (Behavioral adjustments & timing only)' },
              { id: 'low', label: 'Low Cost (Under $25 / DIY filters & plants)' },
              { id: 'medium', label: 'Moderate Cost (Air purifiers, induction transition)' },
            ].map((b) => (
              <label key={b.id} className="radio-label">
                <input
                  type="radio"
                  name="budgetLevel"
                  value={b.id}
                  checked={profile.budgetLevel === b.id}
                  onChange={(e) => handleFieldChange('budgetLevel', e.target.value)}
                />
                {b.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn--primary btn--large"
            disabled={loading || !hasLocation}
          >
            {loading ? 'Crafting Personalized Plan...' : 'Generate My Air Quality Plan'}
          </button>
          {!hasLocation && (
            <p className="form-hint" style={{ color: 'var(--color-warning)' }}>
              Please select or detect a location above before generating the plan.
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
export default ProfileForm;
