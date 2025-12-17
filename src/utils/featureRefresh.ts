/**
 * Utility functions for triggering feature refresh across the application
 */

/**
 * Triggers a feature refresh by setting a flag in localStorage
 * This will cause the FeatureAccessContext to refresh user features
 */
export const triggerFeatureRefresh = () => {
  // Set a timestamp to trigger storage event listeners
  localStorage.setItem('features_updated', Date.now().toString());
  
  // Remove it immediately to clean up
  setTimeout(() => {
    localStorage.removeItem('features_updated');
  }, 100);
};

/**
 * Manually refresh features for the current user
 * This can be called from components that have access to the context
 */
export const requestFeatureRefresh = () => {
  // Dispatch a custom event that components can listen to
  window.dispatchEvent(new CustomEvent('refreshFeatures'));
};