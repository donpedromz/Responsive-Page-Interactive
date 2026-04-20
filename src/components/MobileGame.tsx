import React from 'react';
import { MobileLayout } from './mobile/templates/MobileLayout';
import { MobileComingSoon } from './mobile/organisms/MobileComingSoon';

const MobileGame: React.FC = () => {
  return (
    <MobileLayout>
      <MobileComingSoon />
    </MobileLayout>
  );
};

export default MobileGame;
