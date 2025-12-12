/**
 * Test utility to verify feature refresh functionality
 */

import { triggerFeatureRefresh, requestFeatureRefresh } from './featureRefresh';

export const testFeatureRefresh = () => {
  console.log('Testing feature refresh mechanisms...');
  
  // Test localStorage trigger
  console.log('1. Testing localStorage trigger...');
  triggerFeatureRefresh();
  
  // Test custom event trigger
  console.log('2. Testing custom event trigger...');
  requestFeatureRefresh();
  
  console.log('Feature refresh test completed. Check console for any refresh events.');
};

// Export for debugging purposes
(window as any).testFeatureRefresh = testFeatureRefresh;